import cv2

print("Testing camera indexes...")
for i in range(5):
    cam = cv2.VideoCapture(i, cv2.CAP_DSHOW)  # Use DirectShow on Windows
    is_opened = cam.isOpened()
    print(f"Camera {i}: {'✓ Working' if is_opened else '✗ Not available'}")
    cam.release()

print("\nTrying default camera with DirectShow backend...")
cam = cv2.VideoCapture(0, cv2.CAP_DSHOW)
if cam.isOpened():
    print("✓ Camera successfully opened!")
    ret, frame = cam.read()
    if ret:
        print(f"✓ Frame captured! Size: {frame.shape}")
    else:
        print("✗ Could not read frame")
    cam.release()
else:
    print("✗ Could not open camera")
    print("\nPossible issues:")
    print("1. Camera is being used by another application")
    print("2. Camera permissions not granted to Python")
    print("3. Camera drivers not installed")
    print("\nSolutions:")
    print("- Close Skype, Teams, or other video apps")
    print("- Check Windows Camera Privacy Settings")
    print("- Restart your computer")
