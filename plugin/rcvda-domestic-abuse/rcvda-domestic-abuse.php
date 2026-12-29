<?php
/**
 * Plugin Name:       RCVDA Domestic Abuse
 * Description:       The Cleveland Domestic Abuse evidence dashboard — multi-agency risk (MARAC), police-recorded crime, the criminal justice response and victim-services provision, Cleveland against the North East and England & Wales, over time, via the [rcvda_domestic_abuse] shortcode. Read live from the public open-data repo over the jsDelivr CDN, with automatic fallback to a bundled copy. Data lives in rcvda/tees-valley-domestic-abuse. Companion to rcvda-da-cost (the economic-cost estimate).
 * Version:           0.1.5
 * Author:            RCVDA
 * License:           MIT
 * Text Domain:       rcvda-domestic-abuse
 * Update URI:        https://github.com/rcvda/rcvda-domestic-abuse
 * Primary Branch:    main
 * Release Asset:     true
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RCVDA_DA_VER', '0.1.5' );
define( 'RCVDA_DA_URL', plugin_dir_url( __FILE__ ) );
define( 'RCVDA_DA_DIR', plugin_dir_path( __FILE__ ) );

function rcvda_da_default_ref() {
	return apply_filters( 'rcvda_da_ref', 'main' );
}

function rcvda_da_cdn_url( $repo, $path, $ref = '' ) {
	$ref = $ref ? $ref : rcvda_da_default_ref();
	return sprintf( 'https://cdn.jsdelivr.net/gh/%s@%s/%s', $repo, rawurlencode( $ref ), ltrim( $path, '/' ) );
}

function rcvda_da_register_assets() {
	wp_register_style( 'rcvda-domestic-abuse', RCVDA_DA_URL . 'assets/css/domestic-abuse.css', array(), RCVDA_DA_VER );
	wp_register_script( 'rcvda-domestic-abuse', RCVDA_DA_URL . 'assets/js/domestic-abuse.js', array(), RCVDA_DA_VER, true );
}
add_action( 'init', 'rcvda_da_register_assets' );

/**
 * [rcvda_domestic_abuse source="live" ref="" title="" cost_url=""]
 *
 * source   — "live" (default): load from the jsDelivr CDN, falling back to the bundled copy.
 *            "bundled": use only the bundled copy (no external data request).
 * ref      — git branch or release tag for live data (default filterable "main").
 * title    — masthead heading (default "Cleveland Domestic Abuse"; "none" suppresses it).
 * cost_url — URL of the companion rcvda-da-cost page, for the cross-link (optional).
 */
function rcvda_da_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'source'   => 'live',
			'ref'      => '',
			'title'    => '',
			'cost_url' => '',
		),
		$atts,
		'rcvda_domestic_abuse'
	);

	wp_enqueue_style( 'rcvda-domestic-abuse' );
	wp_enqueue_script( 'rcvda-domestic-abuse' );

	$repo    = 'rcvda/tees-valley-domestic-abuse';
	$source  = ( 'bundled' === strtolower( $atts['source'] ) ) ? 'bundled' : 'live';
	$bundled = RCVDA_DA_URL . 'assets/data/tees-valley-domestic-abuse.json';
	$dsrc    = ( 'live' === $source ) ? rcvda_da_cdn_url( $repo, 'data/tees-valley-domestic-abuse.json', $atts['ref'] ) : $bundled;

	$gloss_fb = RCVDA_DA_URL . 'assets/data/glossary/clr.da.json';
	$gloss    = ( 'live' === $source ) ? rcvda_da_cdn_url( 'rcvda/rcvda-glossary', 'build/clr.da/glossary.json', 'main' ) : $gloss_fb;

	$title = $atts['title'];
	if ( 'none' === strtolower( trim( $title ) ) ) {
		$title = '';
	} elseif ( '' === $title ) {
		$title = 'Cleveland Domestic Abuse';
	}

	static $n = 0;
	$n++;
	$id = 'rcvda-domestic-abuse-' . $n;

	return sprintf(
		'<div class="rcvda-domestic-abuse" id="%s" data-src="%s" data-fallback="%s" data-title="%s" data-cost-url="%s" data-gloss="%s" data-gloss-fallback="%s" data-no-glossary></div>',
		esc_attr( $id ),
		esc_url( $dsrc ),
		esc_url( $bundled ),
		esc_attr( $title ),
		esc_url( $atts['cost_url'] ),
		esc_url( $gloss ),
		esc_url( $gloss_fb )
	);
}
add_shortcode( 'rcvda_domestic_abuse', 'rcvda_da_shortcode' );
