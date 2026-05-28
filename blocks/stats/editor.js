/*
 * editor.js — Interfaz de edición del bloque APD Estadísticas.
 *
 * Sin paso de compilación: usa los globales window.wp.*.
 *
 * Los datos reales de las cifras provienen de ACF (repeater PRO) y se leen
 * en render.php. Este editor no puede acceder a esos datos, por eso la vista
 * previa usa el array FALLBACK con los mismos valores que render.php usa
 * cuando ACF no está disponible.
 *
 * Las tarjetas se muestran con is-visible para que el editor no requiera hacer
 * scroll: la animación solo se ejecuta en el frontend (animation.js).
 */
/* global wp */
( function ( blocks, blockEditor, components, element, i18n ) {
	'use strict';

	/* Desestructuración de las APIs de WordPress que se usan en este archivo */
	var el               = element.createElement;
	var Fragment         = element.Fragment;
	var __               = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var useBlockProps    = blockEditor.useBlockProps;
	var PanelBody        = components.PanelBody;
	var TextControl      = components.TextControl;
	var TextareaControl  = components.TextareaControl;

	/*
	 * Datos de fallback para la vista previa del editor.
	 * Deben coincidir con los del array $stats en render.php para que
	 * el editor sea representativo de lo que se ve en el frontend cuando
	 * ACF no tiene datos guardados.
	 */
	var FALLBACK = [
		{ numero: '+4.000',   descripcion: 'niños y niñas nacen cada año con cardiopatías congénitas', color: '#D50032' },
		{ numero: '+200.000', descripcion: 'Personas adultas viven con ellas',                         color: '#D50032' },
		{ numero: 'Primera',  descripcion: 'Causa de mortalidad infantil',                             color: '#D50032' },
	];

	blocks.registerBlockType( 'apd-nikocrow-blocks/stats', {

		edit: function ( props ) {
			var a  = props.attributes;
			var sa = props.setAttributes;

			var blockProps = useBlockProps( { className: 'apd-stats-block' } );

			return el( Fragment, null,

				/* ── Inspector Controls ── */
				el( InspectorControls, null,

					/* Panel para editar la cabecera de la sección */
					el( PanelBody, { title: __( 'Cabecera', 'apd-nikocrow-blocks' ), initialOpen: true },
						el( TextControl, {
							label:    __( 'Título', 'apd-nikocrow-blocks' ),
							value:    a.titulo_seccion,
							onChange: function ( v ) { sa( { titulo_seccion: v } ); },
						} ),
						el( TextareaControl, {
							label:    __( 'Subtítulo', 'apd-nikocrow-blocks' ),
							value:    a.subtitulo,
							onChange: function ( v ) { sa( { subtitulo: v } ); },
						} ),
						el( TextareaControl, {
							label:    __( 'Párrafo', 'apd-nikocrow-blocks' ),
							value:    a.parrafo,
							onChange: function ( v ) { sa( { parrafo: v } ); },
						} )
					),

					/* Panel para los dos botones de acción al pie del bloque */
					el( PanelBody, { title: __( 'Botones', 'apd-nikocrow-blocks' ), initialOpen: false },
						el( TextControl, {
							label:    __( 'Botón 1 — Texto', 'apd-nikocrow-blocks' ),
							value:    a.btn1Label,
							onChange: function ( v ) { sa( { btn1Label: v } ); },
						} ),
						el( TextControl, {
							label:    __( 'Botón 1 — URL', 'apd-nikocrow-blocks' ),
							value:    a.btn1Url,
							onChange: function ( v ) { sa( { btn1Url: v } ); },
						} ),
						el( TextControl, {
							label:    __( 'Botón 2 — Texto', 'apd-nikocrow-blocks' ),
							value:    a.btn2Label,
							onChange: function ( v ) { sa( { btn2Label: v } ); },
						} ),
						el( TextControl, {
							label:    __( 'Botón 2 — URL', 'apd-nikocrow-blocks' ),
							value:    a.btn2Url,
							onChange: function ( v ) { sa( { btn2Url: v } ); },
						} )
					),

					/*
					 * Panel informativo: explica al editor dónde gestionar los datos reales.
					 * El repeater de ACF PRO aparece como metabox en la barra lateral de la
					 * página, no dentro de este panel, por lo que no hay controles aquí.
					 */
					el( PanelBody, { title: __( 'Datos ACF', 'apd-nikocrow-blocks' ), initialOpen: false },
						el( 'p', {
							style: { fontSize: '12px', color: '#757575', lineHeight: '1.55', margin: 0 },
						}, __( 'Los números, descripciones y colores se editan desde el campo «Estadísticas de Campaña» en la barra lateral de la página (ACF).', 'apd-nikocrow-blocks' ) )
					)
				),

				/* ── Vista previa en el editor ── */
				el( 'section', blockProps,
					el( 'div', { className: 'apd-container' },

						/* Cabecera de la sección */
						el( 'div', { className: 'apd-stats__header' },
							a.titulo_seccion &&
								el( 'h2', { className: 'apd-stats__titulo' }, a.titulo_seccion ),
							a.subtitulo &&
								el( 'p', { className: 'apd-stats__subtitulo' }, a.subtitulo ),
							a.parrafo &&
								el( 'p', { className: 'apd-stats__parrafo' }, a.parrafo )
						),

						/*
						 * Grid de cifras con is-visible precargado: en el editor no
						 * hay scroll, así que se omite la animación de entrada y se
						 * muestran las tarjetas directamente visibles.
						 */
						el( 'div', { className: 'apd-stats__grid' },
							FALLBACK.map( function ( stat, i ) {
								return el( 'div', { key: i, className: 'apd-stats__card is-visible' },
									el( 'p', {
										className: 'apd-stats__number',
										style: { color: stat.color },
									}, stat.numero ),
									el( 'p', { className: 'apd-stats__desc' }, stat.descripcion )
								);
							} )
						),

						/* Botones de acción: renderizados como <span> para no navegar al hacer clic */
						( a.btn1Label || a.btn2Label ) &&
							el( 'div', { className: 'apd-stats__actions' },
								a.btn1Label && el( 'span', { className: 'apd-btn apd-btn--primary' }, a.btn1Label ),
								a.btn2Label && el( 'span', { className: 'apd-btn apd-btn--outline' }, a.btn2Label )
							)
					)
				)
			);
		},

		/* save() es null: el HTML lo genera render.php en el servidor */
		save: function () { return null; },
	} );

} )( window.wp.blocks, window.wp.blockEditor, window.wp.components, window.wp.element, window.wp.i18n );
