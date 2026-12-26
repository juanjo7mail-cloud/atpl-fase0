"""Cielo ancho del mirador. Uso: skyhero.py dawn|dusk"""
import sys
mode=sys.argv[1]; src=open('/home/claude/hero3/hero3.py',encoding='utf8').read(); sys.argv=['x','w',mode,'1','48']; exec(src[:src.index('# ---- cámara')])
VZ=-114.; exec(src[src.index('# ---- cielo'):src.index('HZ=')].replace('SAZ=-30',f'SAZ={VZ-7}'))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; vd=Vector((-math.cos(rad(24)),-math.sin(rad(24)),0)); cam.rotation_euler=(-vd).to_track_quat('Z','Y').to_euler(); cam.location=(0,0,7)
WW,HH=2400,620; cd.sensor_width=36; cd.lens=1850/WW*36; cd.shift_y=(HH/2-8)/WW; s.render.resolution_x,s.render.resolution_y=WW,HH; s.render.image_settings.file_format='PNG'; s.render.filepath=f'{OUT}/spr/{mode}-skyh.png'; bpy.ops.render.render(write_still=True); print('CIELO')
