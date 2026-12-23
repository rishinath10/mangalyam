import sys
from PIL import Image
from rembg import remove, new_session
Image.MAX_IMAGE_PIXELS = None
sess = new_session("isnet-general-use")
src, dst, maxh = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert("RGB")
im.thumbnail((10000, maxh), Image.LANCZOS)
out = remove(im, session=sess, alpha_matting=False, post_process_mask=True)
bb = out.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
out = out.crop(bb)
out.save(dst)
print(dst, out.size)
