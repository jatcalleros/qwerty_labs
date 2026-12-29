'use strict';
// Todo el texto se crea con createElement y textContent: la página nunca interpreta HTML desde JavaScript.
const byId = id => document.getElementById(id);
const el = (tag, attrs = {}, ...children) => {
  const e = document.createElement(tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.append(...children);
  return e;
};

// Preguntas sobre la ley, con semáforo. Las respuestas solo viven en esta página.
{
  const Q = [
    ['¿Tu aviso de privacidad dice qué datos usas, para qué y cómo ejercer derechos sobre ellos?', 'Actualizar el aviso de privacidad'],
    ['¿Proteges esos datos contra pérdida, daño y acceso no autorizado?', 'Las medidas de seguridad'],
    ['¿Hay una persona encargada de atender solicitudes sobre datos personales?', 'Nombrar a la persona encargada'],
    ['¿Podrías responder una solicitud en 20 días hábiles?', 'Un proceso para responder solicitudes'],
    ['Si hay una fuga grave, ¿sabes cómo avisar de inmediato a los afectados?', 'Un plan para avisar de una fuga']
  ];
  const TITLE = { red: 'Alto: tu negocio está en riesgo', amb: 'Precaución: hay cosas sin confirmar', grn: 'Buena señal: vas por buen camino' };
  const TEXT = {
    red: 'Respondiste que no a algo que la ley exige. Atiende primero:',
    amb: 'Si no lo sabes, no puedes demostrarlo. Confirma:',
    grn: 'Cumples con estos cinco puntos según tus respuestas. La ley pide más, y conviene comprobar que funcione en la práctica.'
  };
  const A = Q.map(() => null), qs = byId('qs'), ga = byId('ga'), lamp = document.querySelector('.lamp');

  Q.forEach(([text], i) => {
    const group = el('div', { role: 'group', 'aria-labelledby': 'q' + i });
    ['Sí', 'No', 'No sé'].forEach((t, j) => {
      const b = el('button', { type: 'button', 'aria-pressed': 'false' }, t);
      b.addEventListener('click', () => {
        A[i] = j;
        lamp.classList.remove('go');
        [...group.children].forEach(x => x.setAttribute('aria-pressed', x === b));
        show();
      });
      group.append(b);
    });
    qs.append(el('div', { class: 'q' }, el('p', { id: 'q' + i }, text), group));
    ga.append(el('i'));
  });

  const show = () => {
    const left = A.filter(a => a === null).length, end = !left;
    const no = Q.filter((_, i) => A[i] === 1), unsure = Q.filter((_, i) => A[i] === 2);
    const c = !end ? '' : no.length ? 'red' : unsure.length ? 'amb' : 'grn';
    [...ga.children].forEach((g, i) => { g.className = A[i] === null ? '' : A[i] ? 'bad' : 'good'; });
    byId('out').className = 'out ' + c;
    byId('act').hidden = !end;
    byId('rt').textContent = end ? TITLE[c] : left === 5 ? 'Contesta las cinco preguntas' : left === 1 ? 'Falta 1 pregunta' : `Faltan ${left} preguntas`;
    byId('rp').textContent = end ? TEXT[c] : 'Tus respuestas no se guardan ni se envían.';
    byId('rl').replaceChildren(...(end ? [...no, ...unsure].map(q => el('li', {}, q[1])) : []));
  };

  byId('again').addEventListener('click', () => {
    A.fill(null);
    qs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    show();
    qs.querySelector('button').focus();
  });

  // el semáforo se enciende una vez cuando aparece en pantalla
  const io = new IntersectionObserver(e => {
    if (e[0].isIntersecting) { lamp.classList.add('go'); io.disconnect(); }
  }, { threshold: 1 });
  io.observe(lamp);
}

// El lanzamiento termina solo: desde el 1 de abril de 2027 (hora de Juárez) se ven los precios normales
if (Date.now() >= Date.parse('2027-04-01T00:00:00-06:00')) {
  document.querySelectorAll('[data-oferta]').forEach(e => e.remove());
  document.querySelectorAll('[data-normal]').forEach(e => { e.hidden = false; });
  byId('lt').textContent = 'Precios del diagnóstico';
}

// Reporte de ejemplo
{
  const rows = [...document.querySelectorAll('.f')];
  const count = () => {
    const open = rows.filter(f => !f.matches('.done,.ok'));
    const p = open.filter(f => f.matches('.pr')).length, u = open.length - p;
    [['bu', u, u === 1 ? 'urgente' : 'urgentes'], ['bp', p, 'pronto'], ['bb', rows.length - u - p, 'bien']].forEach(([id, n, word]) => {
      const e = byId(id);
      e.style.flexGrow = n;
      e.dataset.n = n;
      e.textContent = n ? `${n} ${word}` : '';
    });
  };
  document.querySelectorAll('.fix').forEach((b, i) => {
    // cada botón dice en voz alta a qué hallazgo corresponde
    const text = b.parentElement.querySelector('p');
    text.id = 'hallazgo' + i;
    b.setAttribute('aria-describedby', text.id);
    b.addEventListener('click', () => {
      const done = b.parentElement.classList.toggle('done');
    b.textContent = done ? 'Resuelto (deshacer)' : 'Marcar resuelto';
    count();
    });
  });
  count();
}

// Las seis letras de la portada. Funcionan con o sin el teclado en 3D (teclado.js).
const TOP = [
  ['Q', 'Cuentas', '¿Quién tiene acceso?', 'Un exempleado puede conservar su cuenta sin que nadie lo note.'],
  ['W', 'Wi-Fi', '¿Quién usa tu Wi-Fi?', 'Vecinos, visitas y exempleados suelen conservar la contraseña.'],
  ['E', 'Expedientes', '¿Quién abre los expedientes?', 'Deben verlos solo quienes los necesitan, en papel o en la nube.'],
  ['R', 'Respaldos', '¿Ya probaste tus respaldos?', 'Uno que nunca se probó puede fallar justo el día que lo necesitas.'],
  ['T', 'Tráfico de red', '¿Qué entra a tu red?', 'Un firewall bien configurado separa lo permitido de lo sospechoso.'],
  ['Y', 'Correo', '¿Y si el correo es falso?', 'Un solo clic puede entregar la cuenta de todo el negocio.']
];
const hero = { sel: 0, auto: !matchMedia('(prefers-reduced-motion:reduce)').matches, seen: true, paused: false, press() {} };
{
  const keys = byId('keys'), cap = byId('cap'), head = byId('inicio');
  hero.go = (i, byUser) => {
    if (byUser) { hero.auto = false; cap.setAttribute('aria-live', 'polite'); }
    hero.sel = i;
    [...keys.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    cap.replaceChildren(el('b', {}, TOP[i][2]), TOP[i][3]);
    hero.press(TOP[i][0]);
  };
  TOP.forEach(([letter, name], i) => {
    const b = el('button', { type: 'button', 'aria-label': `${letter}: ${name}`, 'aria-pressed': !i }, letter);
    b.addEventListener('click', () => hero.go(i, true));
    keys.append(b);
  });
  const io = new IntersectionObserver(e => { hero.seen = e[0].isIntersecting; });
  io.observe(head);
  // un solo botón detiene todo el movimiento y los atajos de teclado
  const calm = byId('calma');
  const setPause = on => {
    hero.paused = on;
    hero.auto = !on;
    document.documentElement.classList.toggle('quiet', on);
    calm.textContent = on ? 'Reanudar movimiento' : 'Pausar movimiento';
    calm.className = on ? 'play' : '';
  };
  calm.addEventListener('click', () => {
    setPause(!hero.paused);
    if (!hero.paused) hero.go((hero.sel + 1) % 6); // se nota de inmediato que volvió a moverse
  });
  if (!hero.auto) { setPause(true); calm.hidden = true; }
  // solo mueve la tecla en pantalla: lo que se escribe no se guarda ni se envía
  addEventListener('keydown', e => {
    if (!hero.seen || hero.paused || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.key.length !== 1) return;
    const k = e.key.toUpperCase(), i = TOP.findIndex(t => t[0] === k);
    if (i < 0) hero.press(k); else hero.go(i, true);
  });
  setInterval(() => {
    if (hero.auto && hero.seen && !document.hidden && !document.querySelector('#keys:hover, #cap:hover, #keys :focus-visible')) hero.go((hero.sel + 1) % 6);
  }, 3200);
}
