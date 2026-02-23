import os
from PIL import Image
import glob

def compress_images(directory):
    # Support multiple extensions just in case
    extensions = ['*.png', '*.jpg', '*.jpeg']
    
    files_to_process = []
    for ext in extensions:
        # Recursive search using glob
        pattern = os.path.join(directory, '**', ext)
        files_to_process.extend(glob.glob(pattern, recursive=True))
    
    if not files_to_process:
        print(f"No images found in {directory}")
        return

    print(f"Found {len(files_to_process)} images. Starting compression and conversion to WebP...")

    for file_path in files_to_process:
        try:
            # Open image
            with Image.open(file_path) as img:
                # Prepare new filename
                base_name = os.path.splitext(file_path)[0]
                new_file_path = f"{base_name}.webp"
                
                # Convert to RGB if necessary (e.g. for RGBA -> WebP)
                # PIL's WebP support handles RGBA well, but let's ensure quality
                img.save(new_file_path, 'WEBP', quality=80, method=6)
                
                print(f"Converted: {file_path} -> {new_file_path}")
            
            # Remove original file
            os.remove(file_path)
            # print(f"Removed original: {file_path}")
            
        except Exception as e:
            print(f"Error processing {file_path}: {e}")

if __name__ == "__main__":
    target_dir = os.path.join('public', 'Images', 'Burgers')
    compress_images(target_dir)
