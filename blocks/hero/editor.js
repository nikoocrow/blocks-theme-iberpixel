/*
 * editor.js — Interfaz de edición del bloque APD Hero.
 *
 * Sin paso de compilación: usa los globales window.wp.* que WordPress
 * inyecta antes de este script. Las dependencias se declaran en editor.asset.php.
 *
 * Responsabilidades:
 * - Registrar el bloque con blocks.registerBlockType.
 * - Renderizar los controles del panel lateral (InspectorControls).
 * - Mostrar una vista previa fiel al resultado final dentro del editor de bloques.
 * - save() devuelve null porque el HTML lo genera render.php en el servidor.
 */
/* global wp */
( function ( blocks, blockEditor, components, element, i18n ) {
	'use strict';

	/* Desestructuración de las APIs de WordPress que se usan en este archivo */
	var el               = element.createElement;
	var Fragment         = element.Fragment;
	var __               = i18n.__;
	var InspectorControls = blockEditor.InspectorControls;
	var MediaUpload      = blockEditor.MediaUpload;
	var MediaUploadCheck = blockEditor.MediaUploadCheck;
	var useBlockProps    = blockEditor.useBlockProps;
	var PanelBody        = components.PanelBody;
	var TextareaControl  = components.TextareaControl;
	var TextControl      = components.TextControl;
	var SelectControl    = components.SelectControl;
	var RangeControl     = components.RangeControl;
	var ColorPicker      = components.ColorPicker;
	var Button           = components.Button;

	blocks.registerBlockType( 'apd-nikocrow-blocks/hero', {

		edit: function ( props ) {
			var attributes    = props.attributes;
			var setAttributes = props.setAttributes;

			/*
			 * useBlockProps fusiona la clase del bloque con las clases que
			 * WordPress añade (align, ancla, etc.) para que funcionen correctamente
			 * en el editor sin necesidad de gestionar clases manualmente.
			 */
			var blockProps = useBlockProps( {
				className: 'apd-hero-block apd-hero-block--editor',
			} );

			return el(
				Fragment,
				null,

				el( InspectorControls, null,

					/* ── Panel: Contenido ── */
					el( PanelBody,
						{ title: __( 'Contenido', 'apd-nikocrow-blocks' ), initialOpen: true },
						el( TextareaControl, {
							label: __( 'Título', 'apd-nikocrow-blocks' ),
							value: attributes.titulo,
							onChange: function ( v ) { setAttributes( { titulo: v } ); },
						} ),
						el( TextareaControl, {
							label: __( 'Subtítulo', 'apd-nikocrow-blocks' ),
							value: attributes.subtitulo,
							onChange: function ( v ) { setAttributes( { subtitulo: v } ); },
						} ),
						el( TextareaControl, {
							label: __( 'Párrafo', 'apd-nikocrow-blocks' ),
							value: attributes.parrafo,
							onChange: function ( v ) { setAttributes( { parrafo: v } ); },
						} )
					),

					/* ── Panel: Imagen / Video de fondo ── */
					el( PanelBody,
						{ title: __( 'Fondo del Hero', 'apd-nikocrow-blocks' ), initialOpen: false },

						/*
						 * Al cambiar el tipo de fondo se limpia bgMediaUrl para evitar
						 * que una URL de imagen quede guardada cuando se selecciona YouTube
						 * o viceversa.
						 */
						el( SelectControl, {
							label: __( 'Tipo de fondo', 'apd-nikocrow-blocks' ),
							value: attributes.bgMediaType,
							options: [
								{ label: __( 'Imagen', 'apd-nikocrow-blocks' ), value: 'image' },
								{ label: __( 'Video YouTube', 'apd-nikocrow-blocks' ), value: 'youtube' },
							],
							onChange: function ( v ) {
								setAttributes( { bgMediaType: v, bgMediaUrl: '' } );
							},
						} ),

						/* — Selector de imagen desde la librería de medios de WordPress — */
						attributes.bgMediaType === 'image' && el( MediaUploadCheck, null,
							/* Thumbnail de previsualización: permite ver qué imagen está seleccionada */
							attributes.bgMediaUrl && el( 'div', { style: { marginBottom: '8px' } },
								el( 'img', {
									src: attributes.bgMediaUrl,
									alt: '',
									style: { width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px', display: 'block' },
								} )
							),
							el( MediaUpload, {
								onSelect: function ( media ) {
									setAttributes( { bgMediaUrl: media.url } );
								},
								allowedTypes: [ 'image' ],
								value: attributes.bgMediaUrl,
								/* render prop obligatorio: recibe { open } para abrir el modal de medios */
								render: function ( obj ) {
									return el( Button, {
										onClick: obj.open,
										variant: 'secondary',
										style: { width: '100%', justifyContent: 'center', marginBottom: '4px' },
									}, attributes.bgMediaUrl
										? __( 'Cambiar imagen', 'apd-nikocrow-blocks' )
										: __( 'Seleccionar imagen', 'apd-nikocrow-blocks' )
									);
								},
							} ),
							/* Botón para desvincular la imagen sin borrarla de la librería */
							attributes.bgMediaUrl && el( Button, {
								onClick: function () { setAttributes( { bgMediaUrl: '' } ); },
								variant: 'tertiary',
								isDestructive: true,
								style: { width: '100%', justifyContent: 'center' },
							}, __( 'Eliminar imagen', 'apd-nikocrow-blocks' ) )
						),

						/* — Campo URL para YouTube (no usa MediaUpload: YouTube no está en la librería) — */
						attributes.bgMediaType === 'youtube' && el( TextControl, {
							label: __( 'URL de YouTube', 'apd-nikocrow-blocks' ),
							value: attributes.bgMediaUrl,
							placeholder: 'https://www.youtube.com/watch?v=…',
							help: __( 'Acepta youtube.com/watch?v=… o youtu.be/…', 'apd-nikocrow-blocks' ),
							onChange: function ( v ) { setAttributes( { bgMediaUrl: v } ); },
						} ),

						el( RangeControl, {
							label: __( 'Opacidad del overlay', 'apd-nikocrow-blocks' ),
							value: attributes.overlayOpacity,
							onChange: function ( v ) { setAttributes( { overlayOpacity: v } ); },
							min: 0,
							max: 100,
							step: 5,
						} )
					),

					/* ── Panel: Logo decorativo ── */
					el( PanelBody,
						{ title: __( 'Logo decorativo (PNG)', 'apd-nikocrow-blocks' ), initialOpen: false },
						el( MediaUploadCheck, null,
							/* Previsualización del logo con fondo neutro para PNGs transparentes */
							attributes.logoDecorativoUrl && el( 'div', { style: { marginBottom: '8px' } },
								el( 'img', {
									src: attributes.logoDecorativoUrl,
									alt: '',
									style: { width: '100%', height: '100px', objectFit: 'contain', borderRadius: '4px', display: 'block', background: '#f0f0f0' },
								} )
							),
							el( MediaUpload, {
								onSelect: function ( media ) {
									setAttributes( { logoDecorativoUrl: media.url } );
								},
								allowedTypes: [ 'image' ],
								value: attributes.logoDecorativoUrl,
								render: function ( obj ) {
									return el( Button, {
										onClick: obj.open,
										variant: 'secondary',
										style: { width: '100%', justifyContent: 'center', marginBottom: '4px' },
									}, attributes.logoDecorativoUrl
										? __( 'Cambiar logo', 'apd-nikocrow-blocks' )
										: __( 'Seleccionar logo', 'apd-nikocrow-blocks' )
									);
								},
							} ),
							attributes.logoDecorativoUrl && el( Button, {
								onClick: function () { setAttributes( { logoDecorativoUrl: '' } ); },
								variant: 'tertiary',
								isDestructive: true,
								style: { width: '100%', justifyContent: 'center' },
							}, __( 'Eliminar logo', 'apd-nikocrow-blocks' ) )
						)
					),

					/* ── Panel: Botón CTA + color de barra inferior ── */
					el( PanelBody,
						{ title: __( 'Botón CTA', 'apd-nikocrow-blocks' ), initialOpen: false },
						el( TextControl, {
							label: __( 'Texto del botón', 'apd-nikocrow-blocks' ),
							value: attributes.btnLabel,
							onChange: function ( v ) { setAttributes( { btnLabel: v } ); },
						} ),
						el( TextControl, {
							label: __( 'URL del botón', 'apd-nikocrow-blocks' ),
							value: attributes.btnUrl,
							onChange: function ( v ) { setAttributes( { btnUrl: v } ); },
						} ),
						el( 'p', {
							style: { margin: '0 0 8px', fontWeight: 600, fontSize: '11px', textTransform: 'uppercase', color: '#1e1e1e' },
						}, __( 'Color de la barra inferior', 'apd-nikocrow-blocks' ) ),
						el( ColorPicker, {
							color: attributes.barraColor,
							onChange: function ( v ) { setAttributes( { barraColor: v } ); },
							enableAlpha: false,
							copyFormat: 'hex',
						} )
					)
				),

				/* ── Vista previa en el editor ── */
				el( 'div', blockProps,

					/* Zona principal: contiene fondo, overlay y texto en un position:relative */
					el( 'div', { className: 'apd-hero-block__media-wrap' },

						/* Fondo imagen: misma técnica que render.php (background-image para object-position) */
						attributes.bgMediaType === 'image' && attributes.bgMediaUrl &&
							el( 'div', {
								className: 'apd-hero-block__bg',
								style: { backgroundImage: 'url(' + attributes.bgMediaUrl + ')' },
							} ),

						/*
						 * Fondo YouTube: se muestra el thumbnail de maxresdefault en lugar del
						 * iframe real, ya que el autoplay no funciona dentro del editor de bloques.
						 */
						attributes.bgMediaType === 'youtube' && attributes.bgMediaUrl && ( function () {
							var ytMatch = attributes.bgMediaUrl.match( /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/ );
							var ytId = ytMatch ? ytMatch[ 1 ] : null;
							return ytId && el( 'div', {
								className: 'apd-hero-block__bg',
								style: { backgroundImage: 'url(https://img.youtube.com/vi/' + ytId + '/maxresdefault.jpg)' },
							} );
						} )(),

						/* Placeholder con patrón de rayas cuando aún no se ha elegido fondo */
						! attributes.bgMediaUrl &&
							el( 'div', { className: 'apd-hero-block__bg apd-hero-block__bg--empty' } ),

						/* Overlay oscuro: la opacidad se convierte en decimal (0-100 → 0.00-1.00) */
						el( 'div', {
							className: 'apd-hero-block__overlay',
							style: { background: 'rgba(0,0,0,' + ( attributes.overlayOpacity / 100 ).toFixed( 2 ) + ')' },
						} ),

						/* Grid 55/45: columna de texto a la izquierda + logo decorativo a la derecha */
						el( 'div', { className: 'apd-hero-block__content' },
							el( 'div', { className: 'apd-hero-block__text' },
								attributes.titulo &&
									el( 'h1', { className: 'apd-hero-block__titulo' }, attributes.titulo ),
								attributes.subtitulo &&
									el( 'p', { className: 'apd-hero-block__subtitulo' }, attributes.subtitulo ),
								attributes.parrafo &&
									el( 'p', { className: 'apd-hero-block__parrafo' }, attributes.parrafo )
							),
							attributes.logoDecorativoUrl &&
								el( 'div', { className: 'apd-hero-block__deco' },
									el( 'img', {
										src: attributes.logoDecorativoUrl,
										alt: 'A pecho descubierto',
										className: 'apd-hero-block__deco-img',
									} )
								)
						)
					),

					/* Barra inferior: separada del media-wrap para que la curva decorativa sea independiente */
					el( 'div', {
						className: 'apd-hero-block__bar',
						style: { backgroundColor: attributes.barraColor },
					},
						el( 'div', { className: 'apd-hero-block__bar-inner' },
							/* <span> en lugar de <a> para que el editor no navegue al hacer clic */
							el( 'span', { className: 'apd-btn apd-btn--primary apd-hero-block__btn' },
								attributes.btnLabel
							)
						)
					)
				)
			);
		},

		/*
		 * save() devuelve null porque todo el HTML lo genera render.php.
		 * WordPress no almacena HTML estático para este bloque.
		 */
		save: function () {
			return null;
		},
	} );

} )( window.wp.blocks, window.wp.blockEditor, window.wp.components, window.wp.element, window.wp.i18n );
