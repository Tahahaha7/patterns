"""Measure the lower right border using only the source plate.
Run python measure.py path/to/tashfinia.webp with numpy, pillow and scipy.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
from scipy.optimize import minimize

source = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent.parent/'upload/default.webp'
values = np.asarray(Image.open(source).convert('RGB'), dtype=float).mean(axis=2)

def symmetry_center(i, j):
    # The initial centre comes from the middle column of dark diamonds.
    # Opposite samples nearly agree at the centre of either motif.
    x, y = 738.1 + 14.5*i, 364.5 + 14.45*j
    radius = 10 if (i+j)%2==0 else 6
    u,v = np.mgrid[-radius:radius+.125:.25,-radius:radius+.125:.25]
    disk = (np.abs(u)+np.abs(v)<=radius*1.35)
    def loss(params):
        a,b=params
        patch=map_coordinates(values,[y+b+v-.5,x+a+u-.5],order=1)
        return np.mean(np.abs((patch-patch[::-1,::-1])[disk]))+.38*(a*a+b*b)
    result=minimize(loss,[0.,0.],method='Powell',bounds=((-2,2),(-2,2)))
    return x+result.x[0], y+result.x[1]

sites=np.array([(i,j) for j in range(-5,8) for i in range(-1,2)])
measured=np.array([symmetry_center(i,j) for i,j in sites])
def regress(axis):
    A=np.column_stack((np.ones(len(sites)),sites[:,axis]))
    return np.linalg.lstsq(A,measured[:,axis],rcond=None)[0]
center, step=np.asarray([regress(0),regress(1)]).T
error=(measured-center)/step-sites
rms=np.sqrt(np.mean(np.sum(error**2,axis=1)))
print('Number of sites',len(sites))
print('Reference centre',center)
print('Horizontal and vertical pitches',step)
print('RMS error as percentage of site spacing',100*rms)
