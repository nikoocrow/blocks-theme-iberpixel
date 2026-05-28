<?php
/*
 * Render server-side del bloque APD Hero.
 *
 * WordPress llama a este archivo en cada petición de página donde el bloque
 * está insertado. La variable $attributes contiene los valores guardados en
 * el editor de Gutenberg. No se usa save() en JS — todo el HTML lo genera PHP.
 */
defined( 'ABSPATH' ) || exit;

// Extrae atributos con valores por defecto seguros.
$titulo          = $attributes['titulo']            ?? '';
$subtitulo       = $attributes['subtitulo']         ?? '';
$parrafo         = $attributes['parrafo']           ?? '';
$bg_media_url    = $attributes['bgMediaUrl']        ?? '';
$bg_media_type   = $attributes['bgMediaType']       ?? 'image';
$overlay_opacity = (int) ( $attributes['overlayOpacity'] ?? 55 );
$logo_decorativo = $attributes['logoDecorativoUrl'] ?? '';
$btn_label       = $attributes['btnLabel']          ?? '';
$btn_url         = $attributes['btnUrl']            ?? '#dona';
$barra_color     = $attributes['barraColor']        ?? '#3A3A3A';

// Convierte la opacidad (0-100) al rango decimal que acepta rgba() (0.00-1.00).
$overlay_alpha = number_format( $overlay_opacity / 100, 2 );

/*
 * get_block_wrapper_attributes() fusiona la clase personalizada con las clases
 * que WordPress añade automáticamente (alineación, ancla HTML, clases de color...).
 * Es obligatorio para respetar el soporte de "align" y "anchor" declarados en block.json.
 */
$wrapper_attrs = get_block_wrapper_attributes( [ 'class' => 'apd-hero-block' ] );
?>
<div <?php echo $wrapper_attrs; ?>>

	<!-- Zona principal: fondo (imagen o YouTube) + overlay + contenido de texto -->
	<div class="apd-hero-block__media-wrap">

		<?php
		// Si el tipo de fondo es YouTube, extrae el ID del video de la URL
		// y construye la URL de embed con parámetros de autoplay silenciado y sin controles.
		if ( $bg_media_url && $bg_media_type === 'youtube' ) :
			preg_match( '/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/', $bg_media_url, $yt_matches );
			$yt_id = $yt_matches[1] ?? '';
			if ( $yt_id ) :
				// youtube-nocookie.com evita que YouTube coloque cookies de seguimiento en el visitante.
				$yt_src = 'https://www.youtube-nocookie.com/embed/' . $yt_id . '?autoplay=1&mute=1&loop=1&playlist=' . $yt_id . '&controls=0&rel=0&iv_load_policy=3&modestbranding=1&playsinline=1';
		?>
			<div class="apd-hero-block__youtube-wrap">
				<iframe class="apd-hero-block__youtube"
						src="<?php echo esc_url( $yt_src ); ?>"
						frameborder="0"
						allow="autoplay; fullscreen"
						allowfullscreen
						title="<?php esc_attr_e( 'Vídeo de fondo', 'apd-nikocrow-blocks' ); ?>">
				</iframe>
			</div>
		<?php endif; ?>
		<?php elseif ( $bg_media_url ) : ?>
			<!-- Fondo de imagen: se aplica como background-image para permitir object-position vía CSS -->
			<div class="apd-hero-block__bg"
				 style="background-image: url('<?php echo esc_url( $bg_media_url ); ?>')">
			</div>
		<?php endif; ?>

		<!-- Overlay oscuro configurable: permite leer el texto sobre cualquier fondo -->
		<div class="apd-hero-block__overlay"
			 style="background: rgba(0,0,0,<?php echo esc_attr( $overlay_alpha ); ?>)">
		</div>

		<!-- Contenido: grid de 2 columnas en desktop (texto | logo decorativo) -->
		<div class="apd-hero-block__content">

			<div class="apd-hero-block__text">
				<?php if ( $titulo ) : ?>
					<h1 class="apd-hero-block__titulo"><?php echo wp_kses_post( $titulo ); ?></h1>
				<?php endif; ?>
				<?php if ( $subtitulo ) : ?>
					<p class="apd-hero-block__subtitulo"><?php echo wp_kses_post( $subtitulo ); ?></p>
				<?php endif; ?>
				<?php if ( $parrafo ) : ?>
					<p class="apd-hero-block__parrafo"><?php echo wp_kses_post( $parrafo ); ?></p>
				<?php endif; ?>
			</div>

			<?php if ( $logo_decorativo ) : ?>
				<!-- Logo PNG decorativo: solo visible en desktop (oculto en mobile vía CSS) -->
				<div class="apd-hero-block__deco">
					<img src="<?php echo esc_url( $logo_decorativo ); ?>"
						 alt="<?php esc_attr_e( 'A pecho descubierto', 'apd-nikocrow-blocks' ); ?>"
						 class="apd-hero-block__deco-img">
				</div>
			<?php endif; ?>

		</div>

	</div>

	<!-- Barra inferior separada del fondo de medios: color configurable + curva decorativa vía CSS -->
	<div class="apd-hero-block__bar"
		 style="background-color: <?php echo esc_attr( $barra_color ); ?>">
		<div class="apd-hero-block__bar-inner">
			<?php if ( $btn_label ) : ?>
				<a href="<?php echo esc_url( $btn_url ); ?>"
				   class="apd-btn apd-btn--primary apd-hero-block__btn">
					<?php echo esc_html( $btn_label ); ?>
				</a>
			<?php endif; ?>
		</div>
	</div>

</div>
