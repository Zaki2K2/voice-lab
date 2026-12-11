# ice_lab.py - ICE candidate priorities, and which pairs survive each NAT type
TYPE_PREF = {"host": 126, "prflx": 110, "srflx": 100, "relay": 0}     # RFC 8445 recommended
 
def priority(typ, local_pref=65535, component=1):
    return (2**24) * TYPE_PREF[typ] + (2**8) * local_pref + (256 - component)
 
cands = [("relay", "198.51.100.7:50000"), ("host", "192.168.1.20:40000"), ("srflx", "203.0.113.5:61000")]
print("Candidates, best first:")
for typ, addr in sorted(cands, key=lambda c: -priority(c[0])):
    print(f"  a=candidate:1 1 UDP {priority(typ)} {addr.replace(':', ' ')} typ {typ}")
 
# Can a packet from the far side reach Maya through her NAT?
def reaches(nat, far_sent_to_by_maya, port_is_stun_port):
    if nat == "full cone":
        return True                                    # anyone may send to the mapped port
    if nat == "restricted":
        return far_sent_to_by_maya                     # only peers Maya already sent to (ICE checks do this)
    if nat == "symmetric":
        return far_sent_to_by_maya and not port_is_stun_port   # new port per destination
 
print("\nFar side sends to Maya's STUN (srflx) address during ICE checks:")
for nat in ["full cone", "restricted", "symmetric"]:
    ok = reaches(nat, far_sent_to_by_maya=True, port_is_stun_port=True)
    print(f"  {nat:10} -> {'works' if ok else 'dropped -> needs TURN relay'}")
