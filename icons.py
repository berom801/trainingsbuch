import zlib, struct
def png(path, size, pad):
    k=(1-pad)*size/512; c=size/2
    X=lambda v:c+(v-256)*k
    rects=[(120,236,392,276,10),(96,176,136,336,14),(376,176,416,336,14),(60,206,96,306,12),(416,206,452,306,12)]
    R=[(X(a),X(b),X(cc),X(d),r*k) for a,b,cc,d,r in rects]
    cx=cy=c; cr=24*k
    rows=[]
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            px,py=x+.5,y+.5; col=(31,78,140)
            for a,b,cc,d,r in R:
                if a<=px<=cc and b<=py<=d:
                    qx=min(px-a,cc-px); qy=min(py-b,d-py)
                    if qx>=r or qy>=r or (r-qx)**2+(r-qy)**2<=r*r: col=(255,255,255)
            if (px-cx)**2+(py-cy)**2<=cr*cr: col=(240,140,58)
            row+=bytes(col)+b"\xff"
        rows.append(bytes(row))
    raw=b"".join(rows)
    ch=lambda t,d:struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d)&0xffffffff)
    open(path,"wb").write(b"\x89PNG\r\n\x1a\n"+ch(b"IHDR",struct.pack(">IIBBBBB",size,size,8,6,0,0,0))+ch(b"IDAT",zlib.compress(raw,9))+ch(b"IEND",b""))
png("site/icon-192.png",192,.05); png("site/icon-512.png",512,.05); png("site/icon-maskable-512.png",512,.22)
