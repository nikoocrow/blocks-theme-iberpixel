<?php
// Bloquea el acceso directo al archivo fuera del contexto de WordPress.
defined( 'ABSPATH' ) || exit;

/*
 * Registra los tres bloques custom del plugin en el hook 'init'.
 *
 * Se usa register_block_type() apuntando a la carpeta del bloque en lugar
 * de pasar el nombre directamente: WordPress lee el block.json de cada
 * carpeta y registra automáticamente el script del editor, los estilos,
 * el render callback (render.php) y todos los atributos declarados.
 *
 * El orden de registro no afecta al funcionamiento, pero se mantiene
 * coherente con la estructura de la landing: Hero → Stats → CTA.
 */
add_action( 'init', function (): void {
	// Bloque Hero: sección principal con imagen/video de fondo y botón CTA.
	register_block_type( APD_BLOCKS_DIR . 'blocks/hero' );

	// Bloque Estadísticas: cifras de campaña editables desde ACF con animación count-up.
	register_block_type( APD_BLOCKS_DIR . 'blocks/stats' );

	// Bloque CTA: sección de cierre con llamada a la acción sobre fondo de color configurable.
	register_block_type( APD_BLOCKS_DIR . 'blocks/cta' );
} );
