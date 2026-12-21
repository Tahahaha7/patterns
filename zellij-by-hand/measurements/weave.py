"""Re-estimate the blue and gold lattice using the original 800 × 522 image.
Usage: python measure.py /path/to/plate.webp
Requires numpy, scipy and Pillow.
"""
import sys
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.optimize import minimize
import numpy as np

grid=np.array([[0,0],[1,0],[-1,0],[.5,.5],[-.5,.5],[1.5,.5],[-1.5,.5],[0,1],[1,1],[-1,1.]])
nominal=np.array([201.,275.,63.,62.])
Y,X=np.mgrid[-14:14:.8,-14:14:.8]

def recover(im):
    L=np.array(im.convert("RGB"),float).mean(-1)
    def cost(h):
        x,y=h
        a=map_coordinates(L,[y-.5+Y,x-.5+X],order=1)
        aa=np.stack([np.rot90(a,i) for i in range(4)])
        return np.mean(aa.var(axis=0))
    p0=grid*nominal[2:]+nominal[:2]
    obs=np.stack([minimize(cost,c,method="Powell").x for c in p0])
    interval,center=np.array([np.polyfit(grid[:,k],obs[:,k],1) for k in (0,1)]).T
    err=(obs-center)/interval-grid
    print("center",center,"period",interval)
    print("observed in fitted cell widths",(obs-center)/interval)
    print("RMS error in cell widths",np.sqrt(np.mean(np.sum(err**2,axis=1))))
    return center,interval,obs

if __name__=="__main__":
    recover(Image.open(sys.argv[1]))
