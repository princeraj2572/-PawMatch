package com.pawmatch.pet;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

/**
 * Redraws an upload as a fresh JPEG. That proves it is an image and drops its metadata, which can
 * include the owner's location.
 */
final class PhotoEncoder {

	private static final int MAX_SIDE = 1000;

	private static final long MAX_PIXELS = 40_000_000;

	private PhotoEncoder() {
	}

	/** @throws IOException if the bytes are not a readable image of a reasonable size */
	static byte[] toJpeg(byte[] upload) throws IOException {
		BufferedImage source = read(upload);
		double scale = Math.min(1, (double) MAX_SIDE / Math.max(source.getWidth(), source.getHeight()));
		int width = Math.max(1, (int) Math.round(source.getWidth() * scale));
		int height = Math.max(1, (int) Math.round(source.getHeight() * scale));

		BufferedImage target = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
		Graphics2D g = target.createGraphics();
		g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
		g.drawImage(source, 0, 0, width, height, Color.WHITE, null);
		g.dispose();

		ByteArrayOutputStream out = new ByteArrayOutputStream();
		ImageIO.write(target, "jpeg", out);
		return out.toByteArray();
	}

	private static BufferedImage read(byte[] upload) throws IOException {
		try (ImageInputStream in = ImageIO.createImageInputStream(new ByteArrayInputStream(upload))) {
			Iterator<ImageReader> readers = ImageIO.getImageReaders(in);
			if (!readers.hasNext()) {
				throw new IOException("Not an image");
			}
			ImageReader reader = readers.next();
			try {
				reader.setInput(in, true, true);
				// Checked from the header, before a small file can unpack into gigabytes of pixels.
				if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
					throw new IOException("Image is too large");
				}
				return reader.read(0);
			}
			catch (RuntimeException e) {
				throw new IOException("Unreadable image", e);
			}
			finally {
				reader.dispose();
			}
		}
	}

}
