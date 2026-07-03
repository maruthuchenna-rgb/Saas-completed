import os
import struct

def inspect_mp4(filepath):
    if not os.path.exists(filepath):
        print(f"File not found: {filepath}")
        return
    
    with open(filepath, 'rb') as f:
        # Simple parser to find 'mvhd' atom
        data = f.read(1024 * 1024) # Read first MB
        idx = data.find(b'mvhd')
        if idx != -1:
            # mvhd starts after the atom size and type (8 bytes total)
            # version is at offset 8 (1 byte)
            # flag is 3 bytes
            # creation time: 4 bytes (v0) or 8 bytes (v1)
            # modification time: 4 bytes (v0) or 8 bytes (v1)
            # time scale: 4 bytes
            # duration: 4 bytes (v0) or 8 bytes (v1)
            version = data[idx + 4]
            offset = idx + 8
            if version == 1:
                # 8 bytes creation, 8 bytes mod, 4 bytes timescale, 8 bytes duration
                pass
            else:
                # v0: 4 bytes creation, 4 bytes mod, 4 bytes timescale, 4 bytes duration
                # Then comes 36 bytes of matrix, etc.
                # Let's search for 'tkhd' atom which has track width/height
                pass
        
        # Let's search for 'tkhd' atom
        idx_tkhd = data.find(b'tkhd')
        if idx_tkhd != -1:
            # tkhd version
            version = data[idx_tkhd + 4]
            # tkhd flags: 3 bytes
            # If version is 1, larger offsets
            # Let's just inspect the end of tkhd atom which has width and height as fixed-point 16.16 integers
            # For v0: width is at offset 76, height at 80
            # For v1: width is at offset 88, height at 92
            if version == 1:
                w_bytes = data[idx_tkhd + 88:idx_tkhd + 92]
                h_bytes = data[idx_tkhd + 92:idx_tkhd + 96]
            else:
                w_bytes = data[idx_tkhd + 76:idx_tkhd + 80]
                h_bytes = data[idx_tkhd + 80:idx_tkhd + 84]
            
            if len(w_bytes) == 4 and len(h_bytes) == 4:
                w = struct.unpack('>I', w_bytes)[0] >> 16
                h = struct.unpack('>I', h_bytes)[0] >> 16
                print(f"{os.path.basename(filepath)} dimensions: {w}x{h}")
                return
        print(f"Could not parse dimensions for {filepath}")

inspect_mp4(r"c:\Users\Sureshkumar\OneDrive\Desktop\stackly-saas\assets\video\OIG2.mp4")
inspect_mp4(r"c:\Users\Sureshkumar\OneDrive\Desktop\stackly-saas\assets\video\give_another_videos.mp4")
