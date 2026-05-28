<?php
// Bloquea el acceso directo al archivo fuera del contexto de WordPress.
defined( 'ABSPATH' ) || exit;

/*
 * ACF JSON Sync — el archivo acf-json/group_apd_estadisticas.json es la
 * única fuente de verdad para el field group "Estadísticas de Campaña".
 *
 * Por qué solo JSON (sin acf_add_local_field_group):
 * Tener ambos registros activos para el mismo 'key' causaba que ACF
 * no guardara los datos al hacer clic en "Actualizar" en el editor,
 * porque los hooks de guardado entraban en conflicto.
 *
 * Flujo de sincronización:
 * 1. ACF carga la definición desde acf-json/ al arrancar WordPress.
 * 2. Cuando se edita el field group desde ACF → Field Groups y se guarda,
 *    el JSON actualizado se escribe en acf-json/ (dentro del plugin)
 *    en lugar de wp-content/uploads/acf-json/ (ubicación por defecto).
 * 3. El campo repeater requiere ACF PRO. Sin él, el metabox no guarda
 *    datos y el bloque Stats usa los datos de fallback del render.php.
 */

// Redirige el guardado de JSON al directorio del plugin para versionarlo con el código.
add_filter( 'acf/settings/save_json', function (): string {
	return APD_BLOCKS_DIR . 'acf-json';
} );

// Añade el directorio acf-json/ del plugin como ruta de carga de field groups.
add_filter( 'acf/settings/load_json', function ( array $paths ): array {
	$paths[] = APD_BLOCKS_DIR . 'acf-json';
	return $paths;
} );
