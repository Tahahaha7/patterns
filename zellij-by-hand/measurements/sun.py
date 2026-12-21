from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.optimize import minimize
import sys
im=np.array(Image.open(sys.argv[1]).convert('RGB'),float)
Y=im @ [0.299,0.587,0.114]
l=Y[381:477,84:301].mean()
def lookup(x,y,I=Y):return map_coordinates(I,[y-.5,x-.5],order=1)
def corr(x,y):
 x,y=x.ravel(),y.ravel()
 return np.corrcoef(x,y)[0,1]
ang=np.linspace(0,2*np.pi,18*40,endpoint=False)
r=np.arange(5.2,24.5,.13)
def freq(c):
 x,y=c
 u=lookup(r[:,None]*np.cos(ang)+x,r[:,None]*np.sin(ang)+y)
 return np.fft.fft(u)/len(ang)
def fit(c):
 return -np.sum(freq(c)[:,18].real**2)
def period(h):
 xs=np.arange(84,300-abs(h[0]),.5)
 ys=np.arange(381,477-h[1],.5)
 xx,yy=np.meshgrid(xs,ys)
 return -corr(lookup(xx+max(0,-h[0]),yy),lookup(xx+max(0,h[0]),yy+h[1]))
if __name__=='__main__':
 for u in [(119.5,440),(187,440),(254,440)]:
  c=minimize(fit,u).x
  f=freq(c)
  print('center',c)
  print('strongest modes',sorted(enumerate(np.sqrt((abs(f)**2).mean(axis=0))[:60]),key=lambda p:-p[1])[:5])
  print('phase',np.mean(f[:,18]))
 for u in [(67,0),(33.5,58),(-33.5,58)]:
  z=minimize(period,u,method='Nelder-Mead')
  print(z.x,-z.fun)
