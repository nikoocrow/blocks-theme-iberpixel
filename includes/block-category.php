<?php
// Bloquea el acceso directo al archivo fuera del contexto de WordPress.
defined( 'ABSPATH' ) || exit;

/*
 * Registra la categoría "APD Bloques" en el insertor de Gutenberg.
 *
 * Se añade al principio del array para que aparezca antes de las categorías
 * nativas de WordPress (Texto, Multimedia, etc.) y sea fácil de encontrar.
 * El filtro 'block_categories_all' reemplaza al antiguo 'block_categories'
 * disponible desde WordPress 5.8.
 */
add_filter( 'block_categories_all', function ( array $block_categories ): array {
	return array_merge(
		[
			[
				'slug'  => 'apd-bloques',
				'title' => __( 'APD Bloques', 'apd-nikocrow-blocks' ),
				'icon'  => 'heart',
			],
		],
		$block_categories
	);
} );
