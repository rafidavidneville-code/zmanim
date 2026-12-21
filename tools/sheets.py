# Fuller explanations and source sheets for each זמן and festival.
# Applied to src/data.js by tools/apply_sheets.py. A sheet is a list of steps: ('#', heading) starts a
# section; (source key, lead-in) brings the next source, saying why it comes now.
# Writing rules (see the notes on Hebrew order): never put a number, a colon, a semicolon, a full stop or an
# opening bracket between two Hebrew words in English text — put an English word between them instead.

from about import ABOUT  # the explanation at the top of each page

COMMON = {
    'motzash': 'In Israel most calendars end שבת at about 8.5°, roughly 35 to 40 minutes after sunset. In America and Europe 42 or 50 minutes is common. Many [[chassidim|חסידים]] and [[sefardim|ספרדים]] wait for [[rabbeinu-tam|רבינו תם]], 72 minutes, and others do so when they can.',
'chatzosL': 'Calendars give the sun’s lowest point, or the midpoint between sunset and sunrise. The two are almost the same.',
'tefillah': 'Most people work to the [[gra|גר״א]] time, and some are strict for the [[magen-avraham|מגן אברהם]]. The deadline for תפילה is rabbinic, so the later count is relied on more widely here than for קריאת שמע.',
}

WHO = {  # (category, option id) → new “who holds it and why”
('tefillah', 'q_mga72'): 'The [[magen-avraham|מגן אברהם]]’s day, as for קריאת שמע. Those who keep his time for שמע often aim to finish the [[amidah|עמידה]] by his time too.',
('tefillah', 'q_gra'): 'The [[gra|גר״א]]’s day. This is the time most people work to: the deadline for [[tefillah|תפילה]] is rabbinic, so the later count is widely relied on.',
}

from leadins import SHEET, MOED_SHEET  # the source sheets, with their lead-ins
