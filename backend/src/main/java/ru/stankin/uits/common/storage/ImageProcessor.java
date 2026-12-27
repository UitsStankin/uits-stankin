package ru.stankin.uits.common.storage;

import lombok.extern.slf4j.Slf4j;
import net.coobird.thumbnailator.Thumbnails;
import net.coobird.thumbnailator.util.exif.ExifFilterUtils;
import net.coobird.thumbnailator.util.exif.ExifUtils;
import net.coobird.thumbnailator.util.exif.Orientation;
import org.springframework.stereotype.Component;
import ru.stankin.uits.common.exception.InvalidFileException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Slf4j
@Component
public class ImageProcessor {
    private static final long MAX_SIZE_BYTES = 15L * 1024 * 1024;
    private static final long MAX_PIXELS = 25_000_000L;
    private static final int MAX_WIDTH = 1600;
    private static final int THUMBNAIL_SIZE = 240;
    private static final int MAX_HEIGHT = 1600;
    private static final Map<String, String> ALLOWED_FORMATS = Map.of("jpeg", "jpg", "png", "png");
    private static final Map<String, String> FORMATS_BY_EXTENSION = Map.of("jpg", "jpeg", "png", "png");
    private static final String JPEG_FORMAT = "jpeg";
    private static final String PNG_FORMAT = "png";
    private static final float CONVERTED_JPEG_QUALITY = 0.85f;
    private static final int MIN_JPEG_GAIN = 2;
    private static final int JPEG_MARKER_PREFIX = 0xFF;
    private static final int JPEG_START_OF_SCAN = 0xDA;
    private static final int JPEG_EXIF_SEGMENT = 0xE1;
    private static final Set<Orientation> SIDEWAYS = EnumSet.of(
            Orientation.LEFT_TOP, Orientation.RIGHT_TOP, Orientation.RIGHT_BOTTOM, Orientation.LEFT_BOTTOM);

    public ProcessedImage process(byte[] data) {
        if (data.length > MAX_SIZE_BYTES) {
            throw new InvalidFileException("Размер файла превышает " + MAX_SIZE_BYTES / 1024 / 1024 + " МБ");
        }

        String format = inspect(data);

        try {
            BufferedImage original = ImageIO.read(new ByteArrayInputStream(data));
            Orientation orientation = orientation(data, format);
            byte[] encoded = encode(original, MAX_WIDTH, MAX_HEIGHT, format, orientation, false);

            if (isConvertibleToJpeg(format, original)) {
                byte[] jpeg = encode(original, MAX_WIDTH, MAX_HEIGHT, JPEG_FORMAT, orientation, true);

                if (jpeg.length * MIN_JPEG_GAIN <= encoded.length) {
                    return new ProcessedImage(jpeg, ALLOWED_FORMATS.get(JPEG_FORMAT));
                }
            }

            return new ProcessedImage(encoded, ALLOWED_FORMATS.get(format));
        } catch (IOException e) {
            throw new InvalidFileException("Не удалось обработать изображение");
        }
    }

    /**
     * Уменьшенная копия для списков. Формат и расширение — как у основной
     * версии, чтобы ключ варианта отличался только суффиксом.
     */
    public ProcessedImage thumbnail(byte[] data, String extension) {
        String format = FORMATS_BY_EXTENSION.get(extension);

        if (format == null) {
            throw new IllegalArgumentException("Неизвестное расширение: " + extension);
        }

        String sourceFormat = inspect(data);

        try {
            BufferedImage original = ImageIO.read(new ByteArrayInputStream(data));
            byte[] encoded = encode(original, THUMBNAIL_SIZE, THUMBNAIL_SIZE, format,
                    orientation(data, sourceFormat), !format.equals(sourceFormat));

            return new ProcessedImage(encoded, extension);
        } catch (IOException e) {
            throw new InvalidFileException("Не удалось обработать изображение");
        }
    }

    private boolean isConvertibleToJpeg(String format, BufferedImage image) {
        return PNG_FORMAT.equals(format) && (!image.getColorModel().hasAlpha() || isFullyOpaque(image));
    }

    private boolean isFullyOpaque(BufferedImage image) {
        int width = image.getWidth();
        int[] row = new int[width];

        for (int y = 0; y < image.getHeight(); y++) {
            image.getRGB(0, y, width, 1, row, 0, width);

            for (int argb : row) {
                if ((argb >>> 24) != 0xFF) {
                    return false;
                }
            }
        }

        return true;
    }

    private Orientation orientation(byte[] data, String format) {
        if (!JPEG_FORMAT.equals(format)) {
            return Orientation.TOP_LEFT;
        }

        Orientation orientation = null;
        int position = 2;

        while (orientation == null && isHeaderSegment(data, position)) {
            int end = segmentEnd(data, position);

            if (unsigned(data, position + 1) == JPEG_EXIF_SEGMENT) {
                orientation = parseExif(Arrays.copyOfRange(data, position + 4, end));
            }

            position = end;
        }

        return orientation == null ? Orientation.TOP_LEFT : orientation;
    }

    private static boolean isHeaderSegment(byte[] data, int position) {
        if (position + 4 > data.length
                || unsigned(data, position) != JPEG_MARKER_PREFIX
                || unsigned(data, position + 1) == JPEG_START_OF_SCAN) {
            return false;
        }

        int end = segmentEnd(data, position);

        return end > position && end <= data.length;
    }

    private static int segmentEnd(byte[] data, int position) {
        if (unsigned(data, position + 1) == JPEG_MARKER_PREFIX) {
            return position + 1;
        }

        int length = unsigned(data, position + 2) << 8 | unsigned(data, position + 3);

        return length < 2 ? position : position + 2 + length;
    }

    private Orientation parseExif(byte[] segment) {
        try {
            return ExifUtils.getOrientationFromExif(segment);
        } catch (RuntimeException e) {
            log.debug("Ориентация снимка не прочитана: {}", e.toString());

            return null;
        }
    }

    private static int unsigned(byte[] data, int position) {
        return data[position] & 0xFF;
    }

    private byte[] encode(BufferedImage source, int maxWidth, int maxHeight, String format,
                          Orientation orientation, boolean convertedFromPng) throws IOException {
        BufferedImage image = convertedFromPng ? toRgb(source) : source;
        boolean sideways = SIDEWAYS.contains(orientation);
        int uprightWidth = sideways ? image.getHeight() : image.getWidth();
        int uprightHeight = sideways ? image.getWidth() : image.getHeight();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        Thumbnails.Builder<BufferedImage> builder = Thumbnails.of(image)
                .size(Math.min(uprightWidth, maxWidth),
                      Math.min(uprightHeight, maxHeight))
                .keepAspectRatio(true)
                .outputFormat(format);

        if (orientation != Orientation.TOP_LEFT) {
            builder.addFilter(ExifFilterUtils.getFilterForOrientation(orientation));
        }

        if (convertedFromPng) {
            builder.outputQuality(CONVERTED_JPEG_QUALITY);
        }

        builder.toOutputStream(out);

        return out.toByteArray();
    }

    private BufferedImage toRgb(BufferedImage source) {
        if (source.getType() == BufferedImage.TYPE_INT_RGB) {
            return source;
        }

        BufferedImage rgb = new BufferedImage(source.getWidth(), source.getHeight(), BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = rgb.createGraphics();

        try {
            graphics.drawImage(source, 0, 0, null);
        } finally {
            graphics.dispose();
        }

        return rgb;
    }

    private String inspect(byte[] data) {
        try (ImageInputStream stream = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(stream);

            if (!readers.hasNext()) {
                throw new InvalidFileException("Файл не является изображением");
            }

            ImageReader reader = readers.next();

            try {
                reader.setInput(stream);
                String format = reader.getFormatName().toLowerCase(Locale.ROOT);

                if (!ALLOWED_FORMATS.containsKey(format)) {
                    throw new InvalidFileException("Формат " + format + " не поддерживается");
                }

                long pixels = (long) reader.getWidth(0) * reader.getHeight(0);

                if (pixels > MAX_PIXELS) {
                    throw new InvalidFileException(
                            "Изображение больше " + MAX_PIXELS / 1_000_000 + " мегапикселей");
                }

                return format;
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw new InvalidFileException("Не удалось прочитать файл");
        }
    }
}
