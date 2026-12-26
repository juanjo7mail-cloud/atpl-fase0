# Cabina A320 (panel central de cristal / puesto en vuelo). Uso: cab2.py panel|vuelo day|night muestras escala%
import sys; V,MO,SS,ES=sys.argv[1:5]; t=open('/home/claude/hero3/cab.py').read(); sys.argv=['x',MO,'1760',SS]
t=t[:t.index("EYE=Vector((-.53")]; exec(t); r=math.radians; W2,H2=1760,520
if V=='panel': co.location=(.02,-.10,.80); to=Vector((-.12,.62,.235)); c.lens=20; c.shift_x=-.39
else: co.location=(-.02,-.52,.98); to=Vector((-.34,.75,.50)); c.lens=17
co.rotation_euler=(co.location-to).to_track_quat('Z','Y').to_euler(); s.render.resolution_x,s.render.resolution_y=W2,H2; s.render.resolution_percentage=int(ES); s.cycles.use_adaptive_sampling=True; s.render.image_settings.color_mode='RGBA'; s.render.filepath=f'/home/claude/hero3/out/cab/{V}-{MO}.png'; bpy.ops.render.render(write_still=True); print('ESCENA',V)
