/*
 * animation.js — Animación count-up para el bloque APD Estadísticas.
 *
 * Se ejecuta en el frontend (viewScript en block.json). No tiene dependencias
 * de WordPress: se carga como IIFE puro para no bloquear el render de la página.
 *
 * Flujo:
 * 1. Espera a que el grid de estadísticas entre en el viewport (IntersectionObserver).
 * 2. Desconecta el observer de inmediato para que la animación solo ocurra una vez.
 * 3. Muestra cada tarjeta con un desfase de 160 ms (efecto cascada) y arranca
 *    la animación numérica de 0 hasta el valor final en 1 600 ms.
 */
( function () {
	'use strict';

	/* ── Utilidades ── */

	/* Curva de aceleración suave: arranca rápido y desacelera al final */
	function easeOutCubic( t ) {
		return 1 - Math.pow( 1 - t, 3 );
	}

	/* Formatea un entero con puntos como separador de miles (1234 → "1.234") */
	function formatDots( n ) {
		return n.toString().replace( /\B(?=(\d{3})+(?!\d))/g, '.' );
	}

	/*
	 * Extrae la parte numérica de strings como "+4.000 niños/año".
	 * Devuelve { prefix, value, suffix } o null si no hay número.
	 * Se usa para separar el prefijo (+/-), el entero y el sufijo textual
	 * antes de iniciar la animación, y reconstituir el string en cada frame.
	 */
	function parseNumeric( raw ) {
		var match = raw.match( /^([+\-]?)(\d[\d.]*)(.*)$/ );
		if ( ! match ) return null;
		return {
			prefix: match[ 1 ],
			value:  parseInt( match[ 2 ].replace( /\./g, '' ), 10 ),
			suffix: match[ 3 ],
		};
	}

	/*
	 * Anima el contenido de texto del elemento `el` desde 0 hasta `parsed.value`
	 * a lo largo de `duration` milisegundos usando requestAnimationFrame.
	 * En cada frame reconstruye el string completo: prefijo + número formateado + sufijo.
	 */
	function countUp( el, parsed, duration ) {
		var startTime = null;
		function tick( ts ) {
			if ( ! startTime ) startTime = ts;
			var progress = Math.min( ( ts - startTime ) / duration, 1 );
			var current  = Math.round( parsed.value * easeOutCubic( progress ) );
			el.textContent = parsed.prefix + formatDots( current ) + parsed.suffix;
			if ( progress < 1 ) requestAnimationFrame( tick );
		}
		requestAnimationFrame( tick );
	}

	/* ── Init ── */

	function init() {
		var grid = document.querySelector( '.apd-stats__grid' );
		if ( ! grid ) return;

		var cards = Array.prototype.slice.call( grid.querySelectorAll( '.apd-stats__card' ) );
		if ( ! cards.length ) return;

		/*
		 * IntersectionObserver con threshold 0.25: la animación se dispara cuando
		 * al menos el 25 % del grid es visible en el viewport. Se desconecta
		 * inmediatamente para que cada cifra se anime solo una vez por visita.
		 */
		var observer = new IntersectionObserver( function ( entries ) {
			var entry = entries[ 0 ];
			if ( ! entry.isIntersecting ) return;
			observer.disconnect();

			/* Aparición escalonada + count-up por carta */
			cards.forEach( function ( card, index ) {
				var delay   = index * 160; /* 160 ms de desfase entre tarjetas */
				var numEl   = card.querySelector( '.apd-stats__number' );
				/* data-raw contiene el valor original (p.ej. "+4.000") puesto por render.php */
				var parsed  = numEl ? parseNumeric( numEl.dataset.raw || '' ) : null;

				setTimeout( function () {
					/* Añadir is-visible dispara la transición CSS (opacity + translateY) */
					card.classList.add( 'is-visible' );
					if ( numEl && parsed ) {
						countUp( numEl, parsed, 1600 );
					}
				}, delay );
			} );

		}, { threshold: 0.25 } );

		observer.observe( grid );
	}

	/* Arranca después de que el DOM esté listo, o de inmediato si ya lo está */
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}

} )();
