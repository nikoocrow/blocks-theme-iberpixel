<?php
/*
 * Render server-side del bloque APD CTA.
 *
 * Genera la sección de cierre de la landing: título, texto descriptivo
 * y botón de llamada a la acción, todo sobre un fondo de color configurable.
 * El color se pasa como CSS custom property (--cta-bg) en lugar de inline
 * directo para que las reglas del tema no lo sobreescriban con !important.
 */
defined( 'ABSPATH' ) || exit;

// Atributos editables desde el panel lateral del editor.
$titulo    = $attributes['titulo']   ?? '';
$texto     = $attributes['texto']    ?? '';
$btn_label = $attributes['btnLabel'] ?? '';
$btn_url   = $attributes['btnUrl']   ?? '#dona';
$bg_color  = $attributes['bgColor']  ?? '#D50032';

/*
 * get_block_wrapper_attributes() incluye el id de ancla HTML cuando el editor
 * asigna uno (Advanced → HTML anchor), gracias a "anchor": true en block.json.
 * El color de fondo se declara como custom property en el atributo style del
 * <section> para que la regla CSS ".apd-cta-block { background-color: var(--cta-bg) }"
 * pueda consumirlo sin conflictos de especificidad con el tema.
 */
$wrapper_attrs = get_block_wrapper_attributes( [ 'class' => 'apd-cta-block' ] );
?>
<section <?php echo $wrapper_attrs; ?>
         style="--cta-bg: <?php echo esc_attr( $bg_color ); ?>">
	<div class="apd-container">
		<div class="apd-cta__inner">

			<?php if ( $titulo ) : ?>
				<h2 class="apd-cta__title"><?php echo wp_kses_post( $titulo ); ?></h2>
			<?php endif; ?>

			<?php if ( $texto ) : ?>
				<p class="apd-cta__text"><?php echo wp_kses_post( $texto ); ?></p>
			<?php endif; ?>

			<?php if ( $btn_label ) : ?>
				<!-- apd-btn--white: fondo blanco, texto del color de fondo (--cta-bg), hover invertido -->
				<a href="<?php echo esc_url( $btn_url ); ?>"
				   class="apd-btn apd-btn--white">
					<?php echo esc_html( $btn_label ); ?>
				</a>
			<?php endif; ?>

		</div>
	</div>
</section>
