"""Measure centers and rotational orders from the 800 x 522 watercolor.
Run with Python 3, pillow, numpy and scipy. No image rescaling or filtering.
"""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.optimize import minimize

photo = np.array(Image.open(Path(__file__).parent / 'dist/assets/tashfinia.webp').convert('RGB'))
assert photo.shape == (522,800,3)
Y = photo @ [.299,.587,.114]
P = np.arange(800) + .5 + (np.arange(522)[:,None] + .5)*1j
angles = np.arange(120)*(2*np.pi/120)

def report(label, points, indices):
    xy = np.array(points)
    ij = np.array(indices)
    center_ij = ij-ij.mean(0)
    periods = (center_ij*xy).sum(0)/(center_ij**2).sum(0)
    center = (xy-ij*periods).mean(0)
    ratios = (xy-center)/periods
    error = np.linalg.norm(ratios-ij,axis=1)
    print(label, 'RMS as a percent of the repeat',100*np.sqrt(np.mean(error**2)))
    print('grid indices, registered coordinates in tile widths, and normalized error')
    print(np.column_stack([ij,ratios,error]).round(5))

def spectrum(center,lo,hi):
    z = complex(*center)+np.arange(lo,hi,.25)[:,None]*np.exp(1j*angles)
    pixels = map_coordinates(Y, [z.imag-.5,z.real-.5],order=1)
    return np.abs(np.fft.rfft(pixels,axis=1)/120).mean(0)

def refine(center,n,lo,hi):
    return minimize(lambda c:-spectrum(c,lo,hi)[n],center,method='Nelder-Mead',
                    options={'initial_simplex':np.array([center,center+[.37,0],center+[0,.37]]),
                             'xatol':1e-6,'fatol':1e-6}).x

for center,lo,hi in [((170.8153,126.3456),15.5,29.5),((401.29,182.95),4,17),((570.8,224.44),5,19)]:
    amplitudes = spectrum(center,lo,hi)
    n = amplitudes[1:].argmax()+1
    print('Peak angular mode',n,'amplitude',amplitudes[n])

# The upper and lower rows are cropped. Use the visible pixels only.
def score(center):
    z = P[32:217,31:299]-complex(*center)
    w = np.exp(-((abs(z)-22.5)/7)**6)
    return -abs(np.sum(w*(Y[32:217,31:299]-144)*np.exp(20j*np.angle(z)))/w.sum())

indices = [(i,j) for j in (-1,0,1) for i in (-1,0,1)]
flowers = [minimize(score,[170.8+i*88.3,126.35+j*87.8],method='BFGS').x for i,j in indices]
report('Radial rosettes',flowers,indices)

# Test the regularity of the painted petals separately from the construction.
C = refine(np.array([401.3,183]),8,4,50)
print('Star center relative to the width and height of the plate',C / [800,522])
z = P-complex(401.29,182.95)
weights = np.maximum(120-Y,0)*(abs(z)>=7.5)*(abs(z)<16.5)
sectors = np.round(np.angle(z)*4/np.pi).astype(int)%8
S = np.array([np.average(P,weights=weights*(sectors==k)) for k in range(8)])
V = np.exp(1j*np.arange(8)*np.pi/4)
a = np.mean(S*V.conj())
print('Centroids in units of fitted radius',((S-S.mean())/abs(a)).round(5))
print('Octagon RMS as a percent of radius',100*np.sqrt(np.mean(abs(S-S.mean()-V*a)**2))/abs(a))
print('Relative difference in modeled radius (%)',100*(3.35*(2+np.sqrt(2))/abs(a)-1))

# Joint center fit for flowers and diagonally offset gold rings.
indices = [(0,-1),(-1,0),(0,0),(1,0),(2,0),(-.5,-.5),(.5,-.5),(1.5,-.5),(-.5,.5),(.5,.5),(1.5,.5)]
points = []
for i,j in indices:
    guess = np.array([570.69+i*67.16,224.33+j*66.8])
    points.append(refine(guess,*((12,5,19) if i%1==0 else (8,4,18))))
report('Alternating motifs',points,indices)
