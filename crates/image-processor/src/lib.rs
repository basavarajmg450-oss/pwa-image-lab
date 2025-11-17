use wasm_bindgen::prelude::*;
use image::{ImageBuffer, DynamicImage, Luma};
use image::imageops;

#[wasm_bindgen]
pub fn apply_filter(filter_name: &str, image_data: Vec<u8>, width: u32, height: u32, radius: f32) -> Result<Vec<u8>, JsValue> {
    console_error_panic_hook::set_once();

    let mut img = DynamicImage::ImageRgba8(ImageBuffer::from_raw(width, height, image_data).ok_or("Failed to create image buffer")?);

    let processed_img = match filter_name {
        "grayscale" => img.grayscale().to_rgba8(),
        "box_blur" => img.blur(radius).to_rgba8(),
        "sobel" => {
            let gray_img = img.grayscale();
            let sobel_img = imageops::filter3x3(
                &gray_img.to_luma8(),
                &[
                    -1.0, 0.0, 1.0,
                    -2.0, 0.0, 2.0,
                    -1.0, 0.0, 1.0,
                ],
            ); // sobel_img: ImageBuffer<Luma<u8>, _>
            DynamicImage::ImageLuma8(sobel_img).to_rgba8()
        }
        _ => return Err(JsValue::from_str("Unknown filter")),
    };

    Ok(processed_img.into_raw())
}
