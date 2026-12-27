package ru.stankin.uits.common.storage;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import ru.stankin.uits.common.exception.InvalidFileException;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.zip.CRC32;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Тесты обработки изображений. Картинки-фикстуры не нужны: изображение нужного размера
 * и формата собирается прямо здесь через {@link ImageIO}.
 */
class ImageProcessorTest {

    private final ImageProcessor processor = new ImageProcessor();

    @Test
    void process_WhenImageTooLarge_ScalesDownKeepingAspectRatio() throws IOException {
        byte[] original = image(3000, 2000, "jpeg");

        ProcessedImage result = processor.process(original);

        BufferedImage scaled = read(result);
        assertThat(scaled.getWidth()).isEqualTo(1600);
        assertThat(scaled.getHeight()).isBetween(1060, 1070);
    }

    /** Без ограничения снизу мелкая картинка растянулась бы до 1600 и стала мыльной. */
    @Test
    void process_WhenImageSmall_KeepsOriginalSize() throws IOException {
        byte[] original = image(200, 100, "jpeg");

        ProcessedImage result = processor.process(original);

        BufferedImage scaled = read(result);
        assertThat(scaled.getWidth()).isEqualTo(200);
        assertThat(scaled.getHeight()).isEqualTo(100);
    }

    @Test
    void process_WhenJpeg_ReturnsJpgExtension() throws IOException {
        ProcessedImage result = processor.process(image(300, 300, "jpeg"));

        assertThat(result.extension()).isEqualTo("jpg");
    }

    @Test
    void process_WhenPhotoPngHasOpaqueAlphaChannel_StoresJpeg() throws IOException {
        ProcessedImage result = processor.process(TestImages.photoPngWithAlphaChannel(800, 600, 0xFF));

        assertThat(result.extension()).isEqualTo("jpg");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("jpeg");
    }

    @Test
    void process_WhenOnlyTheLastPixelIsNotOpaque_StaysPng() throws IOException {
        ProcessedImage result = processor.process(TestImages.photoPngWithAlphaChannel(800, 600, 0xFE));

        assertThat(result.extension()).isEqualTo("png");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("png");
    }

    @Test
    void process_WhenPng_ReturnsPngExtension() throws IOException {
        ProcessedImage result = processor.process(image(300, 300, "png"));

        assertThat(result.extension()).isEqualTo("png");
        assertThat(read(result).getWidth()).isEqualTo(300);
    }

    @Test
    void process_WhenPhotoPng_ConvertsToJpeg() throws IOException {
        byte[] png = TestImages.photoPng(800, 600, false);

        ProcessedImage result = processor.process(png);

        assertThat(result.extension()).isEqualTo("jpg");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("jpeg");
        assertThat(result.data().length * 2).isLessThanOrEqualTo(png.length);
        assertThat(read(result).getWidth()).isEqualTo(800);
    }

    @Test
    void process_WhenFlatPng_KeepsPng() throws IOException {
        ProcessedImage result = processor.process(TestImages.flatPng(800, 600));

        assertThat(result.extension()).isEqualTo("png");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("png");
    }

    @Test
    void process_WhenPhotoPngHasTransparency_KeepsPng() throws IOException {
        ProcessedImage result = processor.process(TestImages.photoPng(800, 600, true));

        assertThat(result.extension()).isEqualTo("png");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("png");
        assertThat(read(result).getColorModel().hasAlpha()).isTrue();
    }

    @Test
    void thumbnail_WhenMainIsJpegButSourceIsPng_ReturnsJpeg() throws IOException {
        byte[] png = TestImages.photoPng(800, 600, false);

        ProcessedImage result = processor.thumbnail(png, "jpg");

        assertThat(result.extension()).isEqualTo("jpg");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("jpeg");
        assertThat(read(result).getWidth()).isEqualTo(240);
    }

    @Test
    void thumbnail_WhenMainIsPng_ReturnsPng() throws IOException {
        byte[] png = TestImages.photoPng(800, 600, true);

        ProcessedImage result = processor.thumbnail(png, "png");

        assertThat(result.extension()).isEqualTo("png");
        assertThat(TestImages.formatOf(result.data())).isEqualTo("png");
    }

    @Test
    void thumbnail_WhenExtensionIsUnknown_Throws() throws IOException {
        byte[] png = TestImages.flatPng(300, 300);

        assertThatThrownBy(() -> processor.thumbnail(png, "gif"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    /** Расширению и заголовку запроса не верим: формат определяется по содержимому файла. */
    @Test
    void process_WhenNotAnImage_Throws() {
        byte[] executable = "MZ это не картинка".getBytes(StandardCharsets.UTF_8);

        assertThatThrownBy(() -> processor.process(executable))
                .isInstanceOf(InvalidFileException.class)
                .hasMessageContaining("не является изображением");
    }

    /** GIF читается, но в белый список не входит: ресайз убил бы анимацию. */
    @Test
    void process_WhenFormatNotAllowed_Throws() throws IOException {
        byte[] gif = image(300, 300, "gif");

        assertThatThrownBy(() -> processor.process(gif))
                .isInstanceOf(InvalidFileException.class)
                .hasMessageContaining("не поддерживается");
    }

    @Test
    void process_WhenFileExceedsSizeLimit_Throws() {
        byte[] oversized = new byte[16 * 1024 * 1024];

        assertThatThrownBy(() -> processor.process(oversized))
                .isInstanceOf(InvalidFileException.class)
                .hasMessageContaining("превышает");
    }

    @Test
    void process_WhenImageHasTooManyPixels_ThrowsWithoutDecoding() {
        byte[] header = pngHeader(20000, 20000);

        assertThatThrownBy(() -> processor.process(header))
                .isInstanceOf(InvalidFileException.class)
                .hasMessageContaining("мегапикселей");
    }

    @Test
    void process_WhenImageIsWithinPixelLimit_Passes() throws IOException {
        ProcessedImage result = processor.process(image(1000, 1000, "png"));

        assertThat(result.extension()).isEqualTo("png");
    }

    @ParameterizedTest
    @CsvSource({
            "1, WITHOUT_JFIF, 400, 200, LEFT_TOP",
            "2, WITHOUT_JFIF, 400, 200, RIGHT_TOP",
            "3, WITHOUT_JFIF, 400, 200, RIGHT_BOTTOM",
            "4, WITHOUT_JFIF, 400, 200, LEFT_BOTTOM",
            "5, WITHOUT_JFIF, 200, 400, LEFT_TOP",
            "6, WITHOUT_JFIF, 200, 400, RIGHT_TOP",
            "7, WITHOUT_JFIF, 200, 400, RIGHT_BOTTOM",
            "8, WITHOUT_JFIF, 200, 400, LEFT_BOTTOM",
            "6, BEFORE_JFIF, 200, 400, RIGHT_TOP",
            "6, AFTER_JFIF, 200, 400, RIGHT_TOP",
            "0, WITHOUT_JFIF, 400, 200, LEFT_TOP",
            "9, WITHOUT_JFIF, 400, 200, LEFT_TOP"
    })
    void process_WhenPhotoIsRotatedByExif_StoresItUpright(int orientation, TestImages.ExifPlace place,
                                                          int width, int height, Corner red) throws IOException {
        ProcessedImage result = processor.process(TestImages.phonePhoto(400, 200, orientation, place));

        BufferedImage stored = read(result);
        assertThat(stored.getWidth()).isEqualTo(width);
        assertThat(stored.getHeight()).isEqualTo(height);
        assertThat(redCorner(stored)).isEqualTo(red);
    }

    @Test
    void thumbnail_WhenPhotoIsRotatedByExif_IsUprightToo() throws IOException {
        ProcessedImage result = processor.thumbnail(TestImages.phonePhoto(3000, 1500, 6, TestImages.ExifPlace.WITHOUT_JFIF), "jpg");

        BufferedImage stored = read(result);
        assertThat(stored.getWidth()).isEqualTo(120);
        assertThat(stored.getHeight()).isEqualTo(240);
        assertThat(redCorner(stored)).isEqualTo(Corner.RIGHT_TOP);
    }

    @Test
    void process_WhenExifSegmentIsCorrupted_KeepsPhotoAsIs() throws IOException {
        byte[] photo = TestImages.phonePhoto(400, 200, 6, TestImages.ExifPlace.WITHOUT_JFIF);
        Arrays.fill(photo, 22, 48, (byte) 0xFF);

        BufferedImage stored = read(processor.process(photo));

        assertThat(stored.getWidth()).isEqualTo(400);
        assertThat(stored.getHeight()).isEqualTo(200);
    }

    private enum Corner { LEFT_TOP, RIGHT_TOP, LEFT_BOTTOM, RIGHT_BOTTOM }

    private Corner redCorner(BufferedImage image) {
        int left = image.getWidth() / 8;
        int top = image.getHeight() / 8;
        int right = image.getWidth() - left - 1;
        int bottom = image.getHeight() - top - 1;

        if (isRed(image, left, top)) {
            return Corner.LEFT_TOP;
        }
        if (isRed(image, right, top)) {
            return Corner.RIGHT_TOP;
        }

        return isRed(image, left, bottom) ? Corner.LEFT_BOTTOM : Corner.RIGHT_BOTTOM;
    }

    private boolean isRed(BufferedImage image, int x, int y) {
        Color color = new Color(image.getRGB(x, y));

        return color.getRed() > 200 && color.getBlue() < 60;
    }

    private byte[] pngHeader(int width, int height) {
        ByteBuffer ihdr = ByteBuffer.allocate(17);
        ihdr.put("IHDR".getBytes(StandardCharsets.US_ASCII));
        ihdr.putInt(width);
        ihdr.putInt(height);
        ihdr.put((byte) 8);
        ihdr.put((byte) 2);
        ihdr.put((byte) 0);
        ihdr.put((byte) 0);
        ihdr.put((byte) 0);

        CRC32 crc = new CRC32();
        crc.update(ihdr.array());

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.writeBytes(new byte[] {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A});
        out.writeBytes(ByteBuffer.allocate(4).putInt(13).array());
        out.writeBytes(ihdr.array());
        out.writeBytes(ByteBuffer.allocate(4).putInt((int) crc.getValue()).array());

        return out.toByteArray();
    }

    private byte[] image(int width, int height, String format) throws IOException {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, format, out);

        return out.toByteArray();
    }

    private BufferedImage read(ProcessedImage result) throws IOException {
        return ImageIO.read(new ByteArrayInputStream(result.data()));
    }
}
