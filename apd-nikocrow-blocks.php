<?php
/**
 * Plugin Name:       APD Nikocrow Blocks
 * Description:       Bloques Gutenberg personalizados para la campaña "A Pecho Descubierto" – Fundación Menudos Corazones.
 * Version:           1.0.0
 * Author:            Niko Crow
 * Text Domain:       apd-nikocrow-blocks
 * Domain Path:       /languages
 * Requires at least: 6.4
 * Requires PHP:      8.0
 */

/*
 * Se implementa como plugin independiente (no en functions.php) para separar
 * responsabilidades: el theme controla presentación, el plugin controla
 * funcionalidad. Los bloques persisten aunque se cambie el theme.
 */

// Bloquea el acceso directo al archivo fuera del contexto de WordPress.
defined( 'ABSPATH' ) || exit;

// Constantes globales del plugin: versión, ruta absoluta y URL pública.
define( 'APD_BLOCKS_VERSION', '1.0.0' );
define( 'APD_BLOCKS_DIR', plugin_dir_path( __FILE__ ) );
define( 'APD_BLOCKS_URL', plugin_dir_url( __FILE__ ) );

// Carga los módulos del plugin en orden de dependencia.
require_once APD_BLOCKS_DIR . 'includes/block-category.php'; // Categoría en el insertor
require_once APD_BLOCKS_DIR . 'includes/register-blocks.php'; // Registro de los 3 bloques
require_once APD_BLOCKS_DIR . 'includes/acf-field-group.php'; // Field group ACF para Estadísticas
