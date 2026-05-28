/*
 * editor.js — Interfaz de edición del bloque APD CTA.
 *
 * Sin paso de compilación: usa los globales window.wp.*.
 *
 * El color de fondo (bgColor) se aplica como CSS custom property --cta-bg
 * en el blockProps para que la vista previa del editor sea fiel al frontend.
 * save() devuelve null porque el HTML lo genera render.php.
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
	var ColorPicker      = components.ColorPicker;

	blocks.registerBlockType( 'apd-nikocrow-blocks/cta', {

		edit: function ( props ) {
			var a  = props.attributes;
			var sa = props.setAttributes;

			/*
			 * --cta-bg se pasa aquí para que la regla CSS del bloque
			 * "background-color: var(--cta-bg)" funcione en el editor igual que
			 * en el frontend, sin necesidad de inline style directo en el <section>.
			 */
			var blockProps = useBlockProps( {
				className: 'apd-cta-block',
				style: { '--cta-bg': a.bgColor },
			} );

			return el( Fragment, null,

				/* ── Inspector Controls ── */
				el( InspectorControls, null,

					/* Panel: texto del título y del párrafo descriptivo */
					el( PanelBody, { title: __( 'Contenido', 'apd-nikocrow-blocks' ), initialOpen: true },
						el( TextControl, {
							label:    __( 'Título', 'apd-nikocrow-blocks' ),
							value:    a.titulo,
							onChange: function ( v ) { sa( { titulo: v } ); },
						} ),
						el( TextareaControl, {
							label:    __( 'Texto', 'apd-nikocrow-blocks' ),
							value:    a.texto,
							onChange: function ( v ) { sa( { texto: v } ); },
						} )
					),

					/* Panel: texto y URL del botón de llamada a la acción */
					el( PanelBody, { title: __( 'Botón', 'apd-nikocrow-blocks' ), initialOpen: false },
						el( TextControl, {
							label:    __( 'Texto del botón', 'apd-nikocrow-blocks' ),
							value:    a.btnLabel,
							onChange: function ( v ) { sa( { btnLabel: v } ); },
						} ),
						el( TextControl, {
							label:    __( 'URL del botón', 'apd-nikocrow-blocks' ),
							value:    a.btnUrl,
							onChange: function ( v ) { sa( { btnUrl: v } ); },
						} )
					),

					/*
					 * Panel: selector de color de fondo.
					 * ColorPicker actualiza bgColor en tiempo real; useBlockProps
					 * recoge el nuevo valor y actualiza --cta-bg en el editor
					 * sin necesidad de refrescar la página.
					 */
					el( PanelBody, { title: __( 'Diseño', 'apd-nikocrow-blocks' ), initialOpen: false },
						el( 'p', {
							style: { margin: '0 0 8px', fontWeight: 600, fontSize: '11px', textTransform: 'uppercase' },
						}, __( 'Color de fondo', 'apd-nikocrow-blocks' ) ),
						el( ColorPicker, {
							color:          a.bgColor,
							onChange:       function ( v ) { sa( { bgColor: v } ); },
							enableAlpha:    false,
							copyFormat:     'hex',
						} )
					)
				),

				/* ── Vista previa en el editor ── */
				el( 'section', blockProps,
					el( 'div', { className: 'apd-container' },
						el( 'div', { className: 'apd-cta__inner' },
							a.titulo &&
								el( 'h2', { className: 'apd-cta__title' }, a.titulo ),
							a.texto &&
								el( 'p', { className: 'apd-cta__text' }, a.texto ),
							/* <span> en lugar de <a> para que el editor no navegue al hacer clic */
							a.btnLabel &&
								el( 'span', { className: 'apd-btn apd-btn--white' }, a.btnLabel )
						)
					)
				)
			);
		},

		/* save() es null: el HTML lo genera render.php en el servidor */
		save: function () { return null; },
	} );

} )( window.wp.blocks, window.wp.blockEditor, window.wp.components, window.wp.element, window.wp.i18n );
