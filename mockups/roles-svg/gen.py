# Ілюстрації трьох нових ролей наказу Е10 у стилі наявних role-*.png:
# темно-синій контур, голуба «тінь» всередині форм, людина без рис обличчя, білий фон.
# Запуск: python3 gen.py -> role-<slug>.svg поруч.
import os

INK = '#151c33'
BLUE = '#82abf8'
SW = 4.8  # товщина лінії; разом з масштабом 1.15 виходить ~5.5 px, як у референсах

_n = [0]


def shape(d, shade=(-18, -10), fill='#fff'):
    """Замкнена форма: білий заливка + голуба тінь всередині з правого/нижнього краю + контур."""
    _n[0] += 1
    cid = f'c{_n[0]}'
    dx, dy = shade
    return (f'<clipPath id="{cid}"><path d="{d}"/></clipPath>'
            f'<g clip-path="url(#{cid})"><path d="{d}" fill="{BLUE}"/>'
            f'<path d="{d}" fill="{fill}" transform="translate({dx} {dy})"/></g>'
            f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round" stroke-linecap="round"/>')


def solid(d, fill=BLUE):
    return f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{SW}" stroke-linejoin="round" stroke-linecap="round"/>'


def line(d, w=SW):
    return f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def torso(collar='shirt'):
    # плечі й тулуб, низ відкритий (як у референсах лінії йдуть за край)
    body = 'M300 1000 L318 560 Q326 470 410 452 L470 438 L554 438 L614 452 Q698 470 706 560 L724 1000 Z'
    out = shape(body, shade=(-22, 0))
    out += line('M512 520 L512 1000', 6)
    if collar == 'shirt':
        out += shape('M470 438 L512 520 L440 492 L430 450 Z', shade=(0, 0))
        out += shape('M554 438 L512 520 L584 492 L594 450 Z', shade=(0, 0))
    return out


def head(hair='short'):
    s = ''
    s += shape('M466 400 L466 440 Q512 470 558 440 L558 400 Z', shade=(-14, 0))  # шия
    s += shape('M400 262 a22 30 0 1 0 0 60 Z', shade=(-8, 0))  # вухо ліве
    s += shape('M624 262 a22 30 0 1 1 0 60 Z', shade=(-8, 0))  # вухо праве
    s += shape('M412 250 Q412 140 512 136 Q612 140 612 250 L612 300 Q612 410 512 414 Q412 410 412 300 Z', shade=(-20, -12))
    if hair == 'short':
        s += solid('M406 258 Q400 126 512 120 Q626 124 618 258 Q600 196 560 186 Q520 214 452 202 Q420 214 406 258 Z', fill='#fff')
        s += f'<path d="M560 186 Q600 196 618 258 Q622 190 598 158 Z" fill="{BLUE}"/>'
    elif hair == 'side':
        s += solid('M404 262 Q396 122 520 118 Q630 126 620 262 Q610 200 580 176 Q500 206 432 188 Q414 214 404 262 Z', fill='#fff')
        s += f'<path d="M580 176 Q610 200 620 262 Q626 184 600 152 Z" fill="{BLUE}"/>'
    return s


def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect width="1024" height="1024" fill="#fff"/><g transform="translate(512 470) scale(1.15) translate(-512 -470)">{body}</g></svg>'


# ---------- Виконавчий директор: піджак, краватка, планшет з планом і галочкою ----------
def exec_director():
    s = torso(collar=None)
    # сорочка і краватка у вирізі піджака
    s += shape('M470 438 L512 470 L554 438 L560 600 L512 700 L464 600 Z', shade=(0, 0))
    s += solid('M496 470 L528 470 L536 492 L520 506 L540 640 L512 676 L484 640 L504 506 L488 492 Z')
    # лацкани
    s += shape('M470 438 L440 452 L420 520 L464 600 L486 560 Z', shade=(-10, 0))
    s += shape('M554 438 L584 452 L604 520 L560 600 L538 560 Z', shade=(-10, 0))
    # ліва рука (глядача) опущена
    s += shape('M318 560 Q296 600 292 700 L286 860 Q284 900 320 902 Q352 902 356 866 L364 700 Z', shade=(-14, 0))
    # права рука тримає планшет
    s += shape('M706 560 Q740 610 748 700 L760 780 Q764 812 730 816 L640 820 Q612 806 626 780 L690 770 L676 650 Z', shade=(-14, 0))
    # планшет
    s += shape('M560 560 L800 540 L824 820 L584 842 Z', shade=(-16, -10))
    s += solid('M650 540 L720 534 L722 566 L652 572 Z', fill=BLUE)  # затискач
    for i, y in enumerate([620, 662, 704]):
        s += line(f'M612 {y + 4 - i * 2} L700 {y - 4 - i * 2}', 8)
    s += line('M612 760 L760 748', 8)
    # галочка «затверджено»
    s += f'<circle cx="760" cy="650" r="46" fill="{BLUE}" stroke="{INK}" stroke-width="{SW}"/>'
    s += line('M738 652 L755 670 L786 632', 10)
    # кисть на планшеті
    s += shape('M640 790 Q620 770 640 752 L700 748 Q722 760 712 786 Z', shade=(-6, 0))
    s += head('short')
    return svg(s)


# ---------- Фінансовий відділ: стос монет і книга обліку з графіком ----------
def finance():
    s = torso('shirt')
    # ліва рука піднята з монетами
    s += shape('M318 560 Q270 600 250 680 L230 740 Q222 772 254 780 Q284 786 294 752 L320 670 Z', shade=(-12, 0))
    coins = ''
    for i in range(5):
        y = 690 - i * 34
        coins += shape(f'M170 {y} a86 26 0 1 0 172 0 L342 {y + 30} a86 26 0 1 1 -172 0 Z', shade=(-14, -4))
        coins += f'<ellipse cx="256" cy="{y}" rx="86" ry="26" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
    s += coins
    s += f'<ellipse cx="256" cy="554" rx="50" ry="13" fill="{BLUE}"/>'
    s += shape('M226 760 Q206 734 228 712 L292 708 Q316 724 300 754 Z', shade=(-6, 0))  # кисть під монетами
    # права рука тримає книгу обліку
    s += shape('M706 560 Q744 620 750 720 L756 800 Q756 834 722 834 L620 830 Q596 812 612 790 L690 784 L680 660 Z', shade=(-14, 0))
    s += shape('M560 600 L812 580 L830 840 L578 862 Z', shade=(-16, -10))
    s += line('M694 590 L712 850', 6)
    # стовпчики графіка на правій сторінці
    for x, h in [(730, 70), (760, 120), (790, 170)]:
        s += solid(f'M{x} 800 L{x + 20} 798 L{x + 20 - 4} {798 - h} L{x - 4} {800 - h} Z')
    for y in [650, 690, 730, 770]:
        s += line(f'M600 {y + 6} L672 {y}', 7)
    s += shape('M620 808 Q600 786 622 768 L680 764 Q700 778 690 802 Z', shade=(-6, 0))
    s += head('side')
    return svg(s)


# ---------- Контроль витрат: окуляри, ваги і лупа над документом ----------
def cost_control():
    s = torso('shirt')
    # ліва рука тримає ваги
    s += shape('M318 560 Q284 620 276 700 L270 760 Q268 792 300 796 Q330 798 334 766 L344 680 Z', shade=(-12, 0))
    s += line('M300 520 L300 780', 9)
    s += line('M190 560 L410 540', 9)
    s += f'<circle cx="300" cy="520" r="14" fill="{BLUE}" stroke="{INK}" stroke-width="{SW}"/>'
    s += line('M190 560 L150 680 M190 560 L230 680', 6)
    s += line('M410 540 L370 640 M410 540 L450 640', 6)
    s += shape('M140 680 Q190 730 240 680 Z', shade=(0, -8))
    s += shape('M360 640 Q410 690 460 640 Z', shade=(0, -8))
    s += shape('M270 790 Q250 768 272 748 L330 746 Q350 762 338 788 Z', shade=(-6, 0))
    # документ з двома колонками
    s += shape('M590 600 L800 586 L816 840 L606 856 Z', shade=(-16, -10))
    s += line('M700 596 L712 846', 5)
    for y in [650, 690, 730, 770, 810]:
        s += line(f'M620 {y + 4} L684 {y}', 7)
        s += line(f'M726 {y - 2} L786 {y - 6}', 7)
    # права рука з лупою
    s += shape('M706 560 Q756 600 780 660 L800 720 Q808 750 780 760 Q754 766 744 740 L716 670 Z', shade=(-12, 0))
    s += line('M752 742 L712 700', 18)
    s += f'<circle cx="690" cy="676" r="62" fill="{BLUE}" fill-opacity=".35" stroke="{INK}" stroke-width="12"/>'
    s += shape('M760 770 Q742 750 760 730 L806 730 Q826 748 812 772 Z', shade=(-6, 0))
    s += head('short')
    # окуляри (без рис обличчя - лише оправа)
    s += f'<circle cx="468" cy="292" r="36" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
    s += f'<circle cx="556" cy="292" r="36" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
    s += line('M504 290 Q512 282 520 290', 6)
    s += line('M432 286 L414 280 M592 286 L610 280', 6)
    return svg(s)


here = os.path.dirname(os.path.abspath(__file__))
for slug, fn in [('vykonavchyi-dyrektor', exec_director), ('finviddil', finance), ('kontrol-vytrat', cost_control)]:
    _n[0] = 0
    open(os.path.join(here, f'role-{slug}.svg'), 'w').write(fn())
    print(slug)
