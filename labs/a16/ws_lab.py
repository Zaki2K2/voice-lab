# ws_lab.py - echo server + client on localhost, compression off (capture with Wireshark/tshark)
import asyncio, websockets
 
async def echo(ws):
    async for msg in ws:
        await ws.send(msg)                       # server -> client: never masked
 
async def main():
    async with websockets.serve(echo, "127.0.0.1", 8765, compression=None):
        async with websockets.connect("ws://127.0.0.1:8765", compression=None) as ws:
            await ws.send("Hello")                # text frame, opcode 1, masked by the client
            print("text reply:", await ws.recv())
            await ws.send(b"\x00\x01\x02\x03")     # binary frame, opcode 2
            print("binary reply:", (await ws.recv()).hex())
            await ws.ping(b"hi")                  # ping (9) -> pong (10)
        # leaving the block sends close (opcode 8) with code 1000
 
asyncio.run(main())
