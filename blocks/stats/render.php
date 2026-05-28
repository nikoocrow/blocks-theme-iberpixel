<?php
/*
 * Render server-side del bloque APD Estadísticas.
 *
 * Los datos de las cifras se leen desde ACF (campo repeater "estadisticas").
 * Si ACF no está activo o la página no tiene datos guardados, se muestran
 * tres estadísticas de fallback hardcodeadas para que el bloque nunca quede vacío.
 */
defined( 'ABSPATH' ) || exit;

// Atributos editables desde el panel lateral del editor.
$titulo_seccion = $attributes['titulo_seccion'] ?? 'La Realidad Invisible';
$subtitulo      = $attributes['subtitulo']      ?? '';
$parrafo        = $attributes['parrafo']        ?? '';
$btn1_label     = $attributes['btn1Label']      ?? '';
$btn1_url       = $attributes['btn1Url']        ?? '#';
$btn2_label     = $attributes['btn2Label']      ?? '';
$btn2_url       = $attributes['btn2Url']        ?? '#';

/* ── Lectura de datos dinámicos desde ACF ── */
$stats = [];

if ( function_exists( 'get_field' ) ) {
	/*
	 * Cadena de fallbacks para obtener el ID del post actual.
	 * En bloques server-side, $block->context['postId'] es la fuente más
	 * fiable (requiere "usesContext": ["postId"] en block.json).
	 * Sin un ID explícito, get_field() puede leer del post equivocado o
	 * devolver vacío si el contexto global de WordPress no está inicializado.
	 */
	$post_id = 0;
	if ( ! empty( $block->context['postId'] ) ) {
		$post_id = (int) $block->context['postId'];
	} elseif ( get_queried_object_id() ) {
		$post_id = get_queried_object_id();
	} elseif ( get_the_ID() ) {
		$post_id = (int) get_the_ID();
	}

	// Pasa el ID explícitamente para evitar lecturas del post equivocado.
	$stats = $post_id
		? ( get_field( 'estadisticas', $post_id ) ?: [] )
		: ( get_field( 'estadisticas' ) ?: [] );
}

/*
 * Fallback: se usa cuando ACF PRO no está activo (el repeater es PRO),
 * cuando la página no tiene datos guardados todavía, o en entornos locales
 * sin la licencia PRO instalada.
 */
if ( empty( $stats ) ) {
	$stats = [
		[
			'numero'       => '+4.000',
			'descripcion'  => 'niños y niñas nacen cada año con cardiopatías congénitas',
			'color_acento' => '#D50032',
		],
		[
			'numero'       => '+200.000',
			'descripcion'  => 'Personas adultas viven con ellas',
			'color_acento' => '#D50032',
		],
		[
			'numero'       => 'Primera',
			'descripcion'  => 'Causa de mortalidad infantil',
			'color_acento' => '#D50032',
		],
	];
}

/*
 * get_block_wrapper_attributes() incluye automáticamente el id de ancla HTML
 * cuando el editor asigna uno (Advanced → HTML anchor), gracias a que
 * block.json declara "anchor": true en supports.
 */
$wrapper_attrs = get_block_wrapper_attributes( [ 'class' => 'apd-stats-block' ] );
?>
<section <?php echo $wrapper_attrs; ?>>
	<div class="apd-container">

		<!-- Cabecera de sección: título, subtítulo y párrafo descriptivo -->
		<div class="apd-stats__header">
			<?php if ( $titulo_seccion ) : ?>
				<h2 class="apd-stats__titulo"><?php echo esc_html( $titulo_seccion ); ?></h2>
			<?php endif; ?>
			<?php if ( $subtitulo ) : ?>
				<p class="apd-stats__subtitulo"><?php echo esc_html( $subtitulo ); ?></p>
			<?php endif; ?>
			<?php if ( $parrafo ) : ?>
				<p class="apd-stats__parrafo"><?php echo esc_html( $parrafo ); ?></p>
			<?php endif; ?>
		</div>

		<!-- Grid de cifras: 3 columnas en desktop, 1 en mobile -->
		<div class="apd-stats__grid">
			<?php foreach ( $stats as $stat ) :
				$numero      = $stat['numero']       ?? '';
				$descripcion = $stat['descripcion']  ?? '';
				$raw_color   = $stat['color_acento'] ?? '#D50032';

				/*
				 * El campo color_picker de ACF puede devolver string o array
				 * dependiendo del return_format configurado. Se normaliza siempre
				 * a string hex para usarlo en la CSS custom property.
				 */
				$color = is_array( $raw_color ) ? ( $raw_color['hex'] ?? '#D50032' ) : $raw_color;
				$color = $color ?: '#D50032';
			?>
				<div class="apd-stats__card">
					<!--
						data-raw: valor original de la cifra que lee animation.js para
						extraer la parte numérica y animar el count-up al hacer scroll.
						--stat-color: CSS custom property por elemento para el color del número.
						Se usa variable en lugar de color inline para evitar conflictos con
						reglas del tema que usen !important sobre la propiedad color.
					-->
					<p class="apd-stats__number"
					   style="--stat-color: <?php echo esc_attr( $color ); ?>"
					   data-raw="<?php echo esc_attr( $numero ); ?>">
						<?php echo esc_html( $numero ); ?>
					</p>
					<p class="apd-stats__desc"><?php echo esc_html( $descripcion ); ?></p>
				</div>
			<?php endforeach; ?>
		</div>

		<!-- Botones de acción: CTA primario (rojo) y secundario (outline) -->
		<?php if ( $btn1_label || $btn2_label ) : ?>
			<div class="apd-stats__actions">
				<?php if ( $btn1_label ) : ?>
					<a href="<?php echo esc_url( $btn1_url ); ?>"
					   class="apd-btn apd-btn--primary">
						<?php echo esc_html( $btn1_label ); ?>
					</a>
				<?php endif; ?>
				<?php if ( $btn2_label ) : ?>
					<a href="<?php echo esc_url( $btn2_url ); ?>"
					   class="apd-btn apd-btn--outline">
						<?php echo esc_html( $btn2_label ); ?>
					</a>
				<?php endif; ?>
			</div>
		<?php endif; ?>

	</div>
</section>
