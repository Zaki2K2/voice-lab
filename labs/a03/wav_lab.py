# wav_lab.py - read a WAV header and check the frame maths
import wave, os
 
path = 'test.wav'                 # any WAV file
with wave.open(path, 'rb') as w:
    rate = w.getframerate()       # samples per second
    ch = w.getnchannels()         # 1 = mono
    width = w.getsampwidth()      # bytes per sample (2 = 16-bit)
    frames = w.getnframes()       # samples per channel
 
bytes_per_sec = rate * width * ch
data_bytes = frames * width * ch
duration = data_bytes / bytes_per_sec
per_20ms = int(rate * 0.02) * width * ch
 
print('rate', rate, 'channels', ch, 'width', width, 'frames', frames)
print('duration (s):', duration)
print('bytes per 20 ms:', per_20ms)
print('data + 44 header =', data_bytes + 44, '| real size =', os.path.getsize(path))
