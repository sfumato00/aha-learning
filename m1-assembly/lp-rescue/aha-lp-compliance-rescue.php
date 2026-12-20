<?php
/**
 * Plugin Name: Aha Learning — Learning Peers Compliance & SEO Rescue
 * Plugin URI:  https://ahalearninginc.org/learning-peers
 * Description: WordPress Must-Use (MU) plugin for learningpeers.net that eliminates SEO noindex and literal "Site Title" defects (DEF-012), repairs dead Get Started CTAs (DEF-013), blocks unfilled legal template brackets and enforces Pre-Classroom VPC Recording Consent with finite retention TTL (DEF-014 / D-LEGAL-003), governs minor tutor onboarding via the D-LEGAL-002 age-gate switch (DEF-015), and strips third-party ad-tech and Jetpack tracking scripts on minor-facing routes (NJDPA A5328).
 * Version:     1.0.0
 * Author:      Ahalearning Inc. Engineering
 * License:     Proprietary — Ahalearning Inc. (501(c)(3), EIN 92-2493977)
 * Text Domain: aha-lp-rescue
 *
 * Deployment Path: wp-content/mu-plugins/aha-lp-compliance-rescue.php
 * Companion Files:
 *   - wp-content/mu-plugins/vpc-recording-consent-schema.json
 *   - wp-content/mu-plugins/tutor-age-gate-config.json
 *
 * Governance Notice:
 *   All binding legal texts and minor-tutor labor modes remain locked behind
 *   HARD STOP GATE H1 (aha-learning-5yr/m1-assembly/gates/h1-counsel-signoff.json)
 *   until signed off by External Licensed US Counsel.
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'AHA_LP_RESCUE_VERSION' ) ) {
	define( 'AHA_LP_RESCUE_VERSION', '1.0.0' );
}

if ( ! defined( 'AHA_LP_CANONICAL_TITLE' ) ) {
	define( 'AHA_LP_CANONICAL_TITLE', 'Learning Peers | 1-on-1 Near-Peer Mentoring by Aha Learning' );
}

if ( ! defined( 'AHA_LP_CANONICAL_SITE_NAME' ) ) {
	define( 'AHA_LP_CANONICAL_SITE_NAME', 'Learning Peers by Aha Learning' );
}

if ( ! defined( 'AHA_LP_OFFICIAL_EMAIL' ) ) {
	define( 'AHA_LP_OFFICIAL_EMAIL', 'Info@ahalearninginc.org' );
}

if ( ! defined( 'AHA_LP_FALLBACK_CTA_URL' ) ) {
	define( 'AHA_LP_FALLBACK_CTA_URL', 'https://ahalearninginc.org/learning-peers' );
}

if ( ! defined( 'AHA_LP_VPC_COOKIE_NAME' ) ) {
	define( 'AHA_LP_VPC_COOKIE_NAME', 'aha_lp_vpc_verified' );
}

if ( ! defined( 'AHA_LP_MAX_TTL_DAYS' ) ) {
	define( 'AHA_LP_MAX_TTL_DAYS', 90 );
}

if ( ! defined( 'AHA_LP_DEFAULT_TTL_DAYS' ) ) {
	define( 'AHA_LP_DEFAULT_TTL_DAYS', 90 );
}

if ( ! defined( 'AHA_LP_DELETION_SLA_DAYS' ) ) {
	define( 'AHA_LP_DELETION_SLA_DAYS', 30 );
}

/**
 * Main singleton controller for the Learning Peers Compliance & SEO Rescue MU-plugin.
 */
final class AHA_LP_Compliance_Rescue {

	/**
	 * Singleton instance.
	 *
	 * @var self|null
	 */
	private static ?self $instance = null;

	/**
	 * Cached VPC schema/policy configuration.
	 *
	 * @var array<string, mixed>|null
	 */
	private ?array $vpc_config = null;

	/**
	 * Cached D-LEGAL-002 tutor age-gate configuration.
	 *
	 * @var array<string, mixed>|null
	 */
	private ?array $tutor_config = null;

	/**
	 * Notice feedback from current POST request (VPC form).
	 *
	 * @var array{type: string, message: string, record_id?: string}|null
	 */
	private ?array $vpc_feedback = null;

	/**
	 * Notice feedback from current POST request (Tutor form).
	 *
	 * @var array{type: string, message: string, inquiry_id?: string}|null
	 */
	private ?array $tutor_feedback = null;

	/**
	 * Unfilled legal template bracket regex (matches Suite C compliance assertions).
	 *
	 * @var string
	 */
	private const LEGAL_BRACKET_REGEX = '/\[\s*(?:e\.g\.|Insert|TBD|Your\s+|TODO|Placeholder)[^\]]*\]/i';

	/**
	 * Blocked third-party ad-tech, remarketing, and Jetpack tracking host substrings (NJDPA A5328).
	 *
	 * @var array<int, string>
	 */
	private const BLOCKED_TRACKER_PATTERNS = array(
		'googletagmanager.com',
		'googleadservices.com',
		'doubleclick.net',
		'google.com/rmkt',
		'googlesyndication.com',
		'google-analytics.com',
		'connect.facebook.net',
		'analytics.tiktok.com',
		'bat.bing.com',
		'snap.licdn.com',
		'stats.wp.com',
		'pixel.wp.com',
		'hisawyer.com',
	);

	/**
	 * Blocked WordPress script handles from Jetpack / analytics plugins on minor-facing pages.
	 *
	 * @var array<int, string>
	 */
	private const BLOCKED_SCRIPT_HANDLES = array(
		'jetpack-stats',
		'stats',
		'jp-tracks',
		'woocommerce-analytics',
		'grofiles-cards',
		'devicepx',
		'google-analytics',
		'gtag',
		'gtm',
	);

	/**
	 * Boot the MU-plugin singleton.
	 */
	public static function boot(): self {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Register all WordPress hooks, guards, and shortcodes.
	 */
	private function __construct() {
		// 1. DEF-012: Strip noindex / nofollow on public routes and fix literal "Site Title".
		add_filter( 'wp_robots', array( $this, 'enforce_public_index_robots' ), 999 );
		add_filter( 'pre_option_blog_public', array( $this, 'filter_frontend_blog_public' ), 999 );
		add_filter( 'pre_get_document_title', array( $this, 'override_broken_document_title' ), 999 );
		add_filter( 'document_title_parts', array( $this, 'override_document_title_parts' ), 999 );
		add_filter( 'bloginfo', array( $this, 'override_broken_bloginfo_name' ), 999, 2 );
		add_filter( 'option_blogname', array( $this, 'override_broken_option_blogname' ), 999 );
		add_action( 'template_redirect', array( $this, 'start_public_html_guard_buffer' ), 1 );

		// 2. DEF-013 & NJDPA: Repair dead Get Started CTAs and strip raw hisawyer.com iframes.
		add_filter( 'the_content', array( $this, 'sanitize_public_content' ), 999 );
		add_filter( 'render_block', array( $this, 'sanitize_rendered_block' ), 999, 2 );

		// 3. DEF-014: Block publishing pages containing unfilled legal template brackets.
		add_filter( 'wp_insert_post_data', array( $this, 'guard_unfilled_legal_brackets_on_save' ), 20, 2 );
		add_action( 'admin_notices', array( $this, 'render_admin_compliance_notices' ) );

		// 4. NJDPA A5328: Strip third-party ad-tech and Jetpack tracking scripts on minor-facing routes.
		add_filter( 'jetpack_active_modules', array( $this, 'disable_jetpack_tracking_modules' ), 999 );
		add_action( 'init', array( $this, 'remove_jetpack_stats_hooks' ), 999 );
		add_action( 'wp_enqueue_scripts', array( $this, 'strip_ad_tech_scripts' ), 9999 );
		add_filter( 'script_loader_tag', array( $this, 'block_ad_tech_script_tags' ), 9999, 3 );
		add_action( 'send_headers', array( $this, 'send_privacy_security_headers' ) );

		// 5. Private audit post types and POST handlers for VPC Consent (D-LEGAL-003) & Tutor Gate (D-LEGAL-002).
		add_action( 'init', array( $this, 'register_private_compliance_post_types' ) );
		add_action( 'init', array( $this, 'handle_compliance_form_submissions' ), 20 );

		// 6. Shortcodes for VPC Recording Gate & D-LEGAL-002 Tutor Application.
		add_shortcode( 'aha_vpc_recording_gate', array( $this, 'render_vpc_recording_gate_shortcode' ) );
		add_shortcode( 'aha_tutor_application', array( $this, 'render_tutor_application_shortcode' ) );
	}

	/**
	 * Determine whether HARD STOP GATE H1 has been explicitly unlocked by counsel.
	 */
	public function is_h1_counsel_approved(): bool {
		if ( defined( 'AHA_LP_H1_APPROVED' ) ) {
			return true === constant( 'AHA_LP_H1_APPROVED' );
		}
		return 'approved_by_counsel' === get_option( 'aha_lp_h1_gate_status', 'pending_counsel_signoff' );
	}

	/**
	 * Determine whether the current request is a public indexable frontend route.
	 */
	private function is_public_indexable_route(): bool {
		if ( is_admin() || wp_doing_ajax() || wp_doing_cron() ) {
			return false;
		}
		if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
			return false;
		}
		if ( is_preview() || is_search() || is_404() || is_feed() ) {
			return false;
		}
		if ( is_singular() ) {
			$post = get_queried_object();
			if ( $post instanceof WP_Post ) {
				if ( 'publish' !== $post->post_status || post_password_required( $post ) ) {
					return false;
				}
			}
		}
		return true;
	}

	/**
	 * DEF-012: Strip noindex/nofollow from wp_robots on published public routes.
	 *
	 * @param array<string, bool|string> $robots Robots directives.
	 * @return array<string, bool|string>
	 */
	public function enforce_public_index_robots( array $robots ): array {
		if ( defined( 'AHA_LP_ALLOW_NOINDEX_STAGING' ) && true === constant( 'AHA_LP_ALLOW_NOINDEX_STAGING' ) ) {
			return $robots;
		}
		if ( ! $this->is_public_indexable_route() ) {
			return $robots;
		}

		unset( $robots['noindex'], $robots['nofollow'], $robots['none'] );
		$robots['index']  = true;
		$robots['follow'] = true;

		return $robots;
	}

	/**
	 * DEF-012: Prevent WordPress "Discourage search engines" from emitting noindex on public pages.
	 *
	 * @param mixed $pre_option Pre-filtered option value.
	 * @return mixed
	 */
	public function filter_frontend_blog_public( $pre_option ) {
		if ( defined( 'AHA_LP_ALLOW_NOINDEX_STAGING' ) && true === constant( 'AHA_LP_ALLOW_NOINDEX_STAGING' ) ) {
			return $pre_option;
		}
		if ( ! is_admin() && ! wp_doing_ajax() && ! wp_doing_cron() ) {
			return '1';
		}
		return $pre_option;
	}

	/**
	 * DEF-012: Start output buffer on public routes to strip any theme/plugin-injected noindex meta tag
	 * and guarantee no literal "Site Title" reaches public HTML.
	 */
	public function start_public_html_guard_buffer(): void {
		if ( ! $this->is_public_indexable_route() ) {
			return;
		}
		if ( defined( 'AHA_LP_ALLOW_NOINDEX_STAGING' ) && true === constant( 'AHA_LP_ALLOW_NOINDEX_STAGING' ) ) {
			return;
		}
		ob_start( array( $this, 'filter_final_public_html' ) );
	}

	/**
	 * Final HTML safeguard replacing rogue noindex meta tags and literal "Site Title" <title> tags.
	 *
	 * @param string $html Rendered HTML document.
	 * @return string
	 */
	public function filter_final_public_html( string $html ): string {
		if ( '' === trim( $html ) || false === stripos( $html, '<html' ) ) {
			return $html;
		}

		// Replace any <meta name="robots" ... noindex ...> with index, follow.
		$html = (string) preg_replace(
			'/<meta\b[^>]*\bname=(["\'])robots\1[^>]*>/i',
			'<meta name="robots" content="index, follow" />',
			$html
		);

		// Replace literal "Site Title" inside <title>...</title>.
		$html = (string) preg_replace_callback(
			'/<title>(.*?)<\/title>/is',
			static function ( array $matches ): string {
				$raw_title = trim( html_entity_decode( wp_strip_all_tags( $matches[1] ), ENT_QUOTES, 'UTF-8' ) );
				if ( '' === $raw_title || false !== stripos( $raw_title, 'Site Title' ) ) {
					return '<title>' . esc_html( AHA_LP_CANONICAL_TITLE ) . '</title>';
				}
				return $matches[0];
			},
			$html
		);

		return $html;
	}

	/**
	 * DEF-012: Override empty or literal "Site Title" document titles.
	 *
	 * @param string $title Pre-computed title.
	 * @return string
	 */
	public function override_broken_document_title( string $title ): string {
		$trimmed = trim( $title );
		if ( '' !== $trimmed && false === stripos( $trimmed, 'Site Title' ) ) {
			return $title;
		}
		if ( is_front_page() || is_home() ) {
			return AHA_LP_CANONICAL_TITLE;
		}
		$page_title = single_post_title( '', false );
		if ( is_string( $page_title ) && '' !== trim( $page_title ) && false === stripos( $page_title, 'Site Title' ) ) {
			return trim( $page_title ) . ' — ' . AHA_LP_CANONICAL_SITE_NAME;
		}
		return AHA_LP_CANONICAL_TITLE;
	}

	/**
	 * DEF-012: Clean title parts array so WordPress never concatenates "Site Title".
	 *
	 * @param array<string, string> $parts Document title parts.
	 * @return array<string, string>
	 */
	public function override_document_title_parts( array $parts ): array {
		foreach ( array( 'title', 'site', 'tagline' ) as $key ) {
			if ( isset( $parts[ $key ] ) && false !== stripos( (string) $parts[ $key ], 'Site Title' ) ) {
				$parts[ $key ] = 'site' === $key ? AHA_LP_CANONICAL_SITE_NAME : AHA_LP_CANONICAL_TITLE;
			}
		}
		if ( empty( $parts['title'] ) ) {
			$parts['title'] = AHA_LP_CANONICAL_TITLE;
		}
		return $parts;
	}

	/**
	 * DEF-012: Clean bloginfo('name') output if database still stores "Site Title".
	 *
	 * @param string $output Bloginfo value.
	 * @param string $show   Requested field.
	 * @return string
	 */
	public function override_broken_bloginfo_name( string $output, string $show ): string {
		if ( 'name' === $show ) {
			$trimmed = trim( $output );
			if ( '' === $trimmed || false !== stripos( $trimmed, 'Site Title' ) ) {
				return AHA_LP_CANONICAL_SITE_NAME;
			}
		}
		return $output;
	}

	/**
	 * DEF-012: Filter raw blogname option if set to literal "Site Title".
	 *
	 * @param mixed $value Stored option value.
	 * @return mixed
	 */
	public function override_broken_option_blogname( $value ) {
		if ( is_string( $value ) ) {
			$trimmed = trim( $value );
			if ( '' === $trimmed || false !== stripos( $trimmed, 'Site Title' ) ) {
				return AHA_LP_CANONICAL_SITE_NAME;
			}
		}
		return $value;
	}

	/**
	 * Resolve canonical Get Started destination URL (/get-started if published, else umbrella hub).
	 */
	private function resolve_get_started_url(): string {
		$page = get_page_by_path( 'get-started' );
		if ( $page instanceof WP_Post && 'publish' === $page->post_status ) {
			$permalink = get_permalink( $page );
			if ( is_string( $permalink ) && '' !== $permalink ) {
				return $permalink;
			}
		}
		return AHA_LP_FALLBACK_CTA_URL;
	}

	/**
	 * DEF-013, DEF-014, & NJDPA: Sanitize public post/page content:
	 * 1. Block unfilled legal template brackets from rendering publicly.
	 * 2. Strip any raw hisawyer.com iframes.
	 * 3. Repair dead Get Started / CTA anchor tags missing a valid href.
	 *
	 * @param string $content Post content HTML.
	 * @return string
	 */
	public function sanitize_public_content( string $content ): string {
		if ( is_admin() || '' === trim( $content ) ) {
			return $content;
		}

		// Defense-in-depth: never expose legacy pages containing unfilled legal template brackets.
		if ( 1 === preg_match( self::LEGAL_BRACKET_REGEX, $content ) ) {
			return $this->render_h1_legal_maintenance_notice();
		}

		// Strip any raw hisawyer.com iframe embeds (NJDPA A5328 / D-ARCH-001 Mode B).
		$content = (string) preg_replace(
			'/<iframe\b[^>]*\bsrc=(["\'])[^"\']*hisawyer\.com[^"\']*\1[^>]*>.*?<\/iframe>/is',
			'<div class="aha-lp-notice" role="region" aria-label="Parent Registration Handoff">'
			. '<p><strong>Parent / Legal Guardian Registration Notice:</strong> To protect student privacy under NJDPA A5328, interactive class schedules are hosted without embedded third-party trackers on our main portal.</p>'
			. '<p><a class="aha-lp-btn" href="https://ahalearninginc.org/register">View Zero-Tracker Class Schedules</a></p>'
			. '</div>',
			$content
		);

		return $this->repair_dead_cta_anchors( $content );
	}

	/**
	 * Repair dead CTA links inside Gutenberg block HTML output.
	 *
	 * @param string               $block_content Rendered block HTML.
	 * @param array<string, mixed> $block         Block metadata.
	 * @return string
	 */
	public function sanitize_rendered_block( string $block_content, array $block ): string {
		if ( is_admin() || '' === trim( $block_content ) ) {
			return $block_content;
		}
		if ( 1 === preg_match( self::LEGAL_BRACKET_REGEX, $block_content ) ) {
			return $this->render_h1_legal_maintenance_notice();
		}
		return $this->repair_dead_cta_anchors( $block_content );
	}

	/**
	 * Repair <a> elements with missing, empty, "#", "null", or javascript:void href values.
	 *
	 * @param string $html Input HTML snippet.
	 * @return string
	 */
	private function repair_dead_cta_anchors( string $html ): string {
		$target_url = esc_url( $this->resolve_get_started_url() );

		return (string) preg_replace_callback(
			'/<a\b([^>]*)>(.*?)<\/a>/is',
			static function ( array $matches ) use ( $target_url ): string {
				$attrs = $matches[1];
				$inner = $matches[2];
				$text  = strtolower( trim( wp_strip_all_tags( $inner ) ) );

				$is_cta_like = (
					false !== strpos( $text, 'get started' )
					|| false !== strpos( $text, 'enroll' )
					|| false !== strpos( $text, 'start now' )
					|| false !== strpos( $text, 'sign up' )
					|| false !== strpos( $text, 'book' )
					|| false !== stripos( $attrs, 'wp-block-button__link' )
					|| false !== stripos( $attrs, 'button' )
				);

				if ( 1 === preg_match( '/\bhref=(["\'])(.*?)\1/i', $attrs, $href_match ) ) {
					$href_val = strtolower( trim( $href_match[2] ) );
					$is_dead  = (
						'' === $href_val
						|| '#' === $href_val
						|| 'null' === $href_val
						|| 'undefined' === $href_val
						|| 0 === strpos( $href_val, 'javascript:' )
					);
					if ( $is_dead ) {
						$fixed_attrs = (string) preg_replace(
							'/\bhref=(["\'])(.*?)\1/i',
							'href="' . $target_url . '"',
							$attrs,
							1
						);
						return '<a' . $fixed_attrs . '>' . $inner . '</a>';
					}
					return $matches[0];
				}

				// No href attribute at all (e.g., Gutenberg button saved without URL -> href: null).
				if ( $is_cta_like ) {
					return '<a href="' . $target_url . '"' . $attrs . '>' . $inner . '</a>';
				}

				return $matches[0];
			},
			$html
		);
	}

	/**
	 * Render a clean public fallback if a legacy page still contains unfilled legal brackets.
	 */
	private function render_h1_legal_maintenance_notice(): string {
		return '<div class="aha-lp-counsel-lock" data-counsel-lock="H1-PENDING" role="status" style="border:2px solid #C8A252;background:#F8F6F0;color:#143D30;padding:1.25rem;border-radius:8px;margin:1rem 0;">'
			. '<p style="margin:0 0 0.5rem 0;font-weight:700;">Policy Update in Progress — External Counsel Review (Gate H1)</p>'
			. '<p style="margin:0;">This policy page is being updated with finalized disclosures from Ahalearning Inc.\'s External Licensed Counsel under Milestone 1 Governance Gate H1. For immediate parent or privacy inquiries, please contact <a href="mailto:' . esc_attr( AHA_LP_OFFICIAL_EMAIL ) . '">' . esc_html( AHA_LP_OFFICIAL_EMAIL ) . '</a> or visit <a href="https://ahalearninginc.org/privacy-policy">ahalearninginc.org/privacy-policy</a>.</p>'
			. '</div>';
	}

	/**
	 * DEF-014: Prevent publishing any post or page that still contains unfilled legal brackets.
	 *
	 * @param array<string, mixed> $data    Slashed post data.
	 * @param array<string, mixed> $postarr Raw post array.
	 * @return array<string, mixed>
	 */
	public function guard_unfilled_legal_brackets_on_save( array $data, array $postarr ): array {
		$post_type = isset( $data['post_type'] ) ? (string) $data['post_type'] : '';
		if ( in_array( $post_type, array( 'revision', 'auto-draft', 'aha_vpc_consent', 'aha_tutor_inquiry' ), true ) ) {
			return $data;
		}

		$status  = isset( $data['post_status'] ) ? (string) $data['post_status'] : '';
		$content = isset( $data['post_content'] ) ? wp_unslash( (string) $data['post_content'] ) : '';

		if ( in_array( $status, array( 'publish', 'future', 'private' ), true ) && 1 === preg_match_all( self::LEGAL_BRACKET_REGEX, $content, $found ) ) {
			$data['post_status'] = 'draft';
			$user_id             = get_current_user_id();
			if ( $user_id > 0 ) {
				set_transient(
					'aha_lp_bracket_block_' . $user_id,
					array(
						'post_title' => isset( $data['post_title'] ) ? sanitize_text_field( wp_unslash( (string) $data['post_title'] ) ) : 'Untitled',
						'matches'    => array_slice( array_unique( $found[0] ), 0, 5 ),
					),
					180
				);
			}
		}

		return $data;
	}

	/**
	 * Render WordPress Admin warnings for blocked legal brackets, disabled indexing, or H1 pending lock.
	 */
	public function render_admin_compliance_notices(): void {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return;
		}

		$user_id = get_current_user_id();
		$blocked = $user_id > 0 ? get_transient( 'aha_lp_bracket_block_' . $user_id ) : false;
		if ( is_array( $blocked ) ) {
			delete_transient( 'aha_lp_bracket_block_' . $user_id );
			$samples = isset( $blocked['matches'] ) && is_array( $blocked['matches'] ) ? implode( ', ', array_map( 'esc_html', $blocked['matches'] ) ) : '';
			echo '<div class="notice notice-error is-dismissible"><p>'
				. '<strong>Aha Learning Compliance Guard (DEF-014):</strong> Publishing was blocked for <em>'
				. esc_html( (string) ( $blocked['post_title'] ?? 'this document' ) )
				. '</em> because unfilled legal template brackets were detected (<code>' . $samples . '</code>). '
				. 'The document was saved as <strong>Draft</strong>. Replace all template brackets with finalized counsel-approved text under HARD STOP GATE H1 (D-LEGAL-003) before publishing.'
				. '</p></div>';
		}

		if ( '0' === (string) get_option( 'blog_public', '1' ) && current_user_can( 'manage_options' ) ) {
			echo '<div class="notice notice-warning"><p>'
				. '<strong>Aha Learning SEO Rescue (DEF-012):</strong> WordPress Setting <em>Reading &rarr; Discourage search engines</em> is still checked in the database. '
				. 'The MU-plugin is forcing <code>index, follow</code> on public pages, but please uncheck that box under Settings &rarr; Reading for clean persistence.'
				. '</p></div>';
		}

		if ( ! $this->is_h1_counsel_approved() && current_user_can( 'manage_options' ) ) {
			echo '<div class="notice notice-info"><p>'
				. '<strong>Aha Learning Governance Notice (HARD STOP GATE H1):</strong> External Licensed Counsel sign-off is currently <code>PENDING_COUNSEL_SIGNOFF</code>. '
				. 'Under-18 tutor onboarding remains held at the 18+ safety floor (D-LEGAL-002), and VPC recording consent enforces a finite '
				. esc_html( (string) $this->get_effective_ttl_days() )
				. '-day maximum retention cap pending D-LEGAL-003 sign-off.'
				. '</p></div>';
		}
	}

	/**
	 * NJDPA A5328: Disable Jetpack tracking and advertising modules on learningpeers.net.
	 *
	 * @param array<int, string> $modules Active Jetpack modules.
	 * @return array<int, string>
	 */
	public function disable_jetpack_tracking_modules( array $modules ): array {
		$disallowed = array( 'stats', 'wordads', 'google-analytics', 'blaze' );
		return array_values( array_diff( $modules, $disallowed ) );
	}

	/**
	 * NJDPA A5328: Remove Jetpack stats pixel hooks on frontend minor-facing pages.
	 */
	public function remove_jetpack_stats_hooks(): void {
		if ( is_admin() ) {
			return;
		}
		remove_action( 'wp_footer', 'stats_footer', 101 );
		remove_action( 'wp_head', 'stats_add_shutdown_action' );
		remove_action( 'wp_footer', 'jetpack_stats_footer', 101 );
	}

	/**
	 * NJDPA A5328: Dequeue any enqueued script matching known ad-tech, remarketing, or tracking domains.
	 */
	public function strip_ad_tech_scripts(): void {
		if ( is_admin() ) {
			return;
		}

		foreach ( self::BLOCKED_SCRIPT_HANDLES as $handle ) {
			wp_dequeue_script( $handle );
			wp_deregister_script( $handle );
		}

		global $wp_scripts;
		if ( ! ( $wp_scripts instanceof WP_Scripts ) || empty( $wp_scripts->registered ) ) {
			return;
		}

		foreach ( $wp_scripts->registered as $handle => $script ) {
			$src = is_string( $script->src ) ? strtolower( $script->src ) : '';
			if ( '' === $src ) {
				continue;
			}
			foreach ( self::BLOCKED_TRACKER_PATTERNS as $pattern ) {
				if ( false !== strpos( $src, $pattern ) ) {
					wp_dequeue_script( (string) $handle );
					wp_deregister_script( (string) $handle );
					break;
				}
			}
		}
	}

	/**
	 * NJDPA A5328: Final filter blocking any third-party ad-tech <script> tag from rendering.
	 *
	 * @param string $tag    Script HTML tag.
	 * @param string $handle Script handle.
	 * @param string $src    Script source URL.
	 * @return string
	 */
	public function block_ad_tech_script_tags( string $tag, string $handle, string $src ): string {
		if ( is_admin() ) {
			return $tag;
		}

		$haystack = strtolower( $handle . ' ' . $src . ' ' . $tag );
		foreach ( self::BLOCKED_TRACKER_PATTERNS as $pattern ) {
			if ( false !== strpos( $haystack, $pattern ) ) {
				return '';
			}
		}
		return $tag;
	}

	/**
	 * Emit privacy-protective HTTP security headers on frontend responses.
	 */
	public function send_privacy_security_headers(): void {
		if ( is_admin() || headers_sent() ) {
			return;
		}
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Referrer-Policy: strict-origin-when-cross-origin' );
		header( 'Permissions-Policy: interest-cohort=()' );
	}

	/**
	 * Register strictly non-public CPTs for coordinator audit logs of VPC consents and tutor inquiries.
	 */
	public function register_private_compliance_post_types(): void {
		register_post_type(
			'aha_vpc_consent',
			array(
				'labels'              => array(
					'name'          => 'VPC Recording Consents',
					'singular_name' => 'VPC Recording Consent',
				),
				'public'              => false,
				'publicly_queryable'  => false,
				'exclude_from_search' => true,
				'show_ui'             => true,
				'show_in_menu'        => true,
				'show_in_rest'        => false,
				'menu_icon'           => 'dashicons-shield-alt',
				'capability_type'     => 'post',
				'supports'            => array( 'title', 'custom-fields' ),
			)
		);

		register_post_type(
			'aha_tutor_inquiry',
			array(
				'labels'              => array(
					'name'          => 'Mentor Inquiries (D-LEGAL-002)',
					'singular_name' => 'Mentor Inquiry',
				),
				'public'              => false,
				'publicly_queryable'  => false,
				'exclude_from_search' => true,
				'show_ui'             => true,
				'show_in_menu'        => true,
				'show_in_rest'        => false,
				'menu_icon'           => 'dashicons-welcome-learn-more',
				'capability_type'     => 'post',
				'supports'            => array( 'title', 'custom-fields' ),
			)
		);
	}

	/**
	 * Load VPC Recording Consent JSON schema & policy defaults from companion file or safe fallback.
	 *
	 * @return array<string, mixed>
	 */
	public function get_vpc_config(): array {
		if ( null !== $this->vpc_config ) {
			return $this->vpc_config;
		}

		$path = __DIR__ . '/vpc-recording-consent-schema.json';
		if ( is_readable( $path ) ) {
			$raw = file_get_contents( $path );
			if ( is_string( $raw ) ) {
				$decoded = json_decode( $raw, true );
				if ( is_array( $decoded ) && isset( $decoded['policy_defaults'] ) && is_array( $decoded['policy_defaults'] ) ) {
					$this->vpc_config = $decoded;
					return $this->vpc_config;
				}
			}
		}

		$this->vpc_config = array(
			'schema_version'      => '1.0.0',
			'counsel_lock_status' => 'PENDING_COUNSEL_SIGNOFF',
			'policy_defaults'     => array(
				'retention_ttl_days'              => AHA_LP_DEFAULT_TTL_DAYS,
				'retention_ttl_min_days'          => 30,
				'retention_ttl_max_days'          => AHA_LP_MAX_TTL_DAYS,
				'indefinite_retention_prohibited' => true,
				'parent_deletion_request_sla_days'=> AHA_LP_DELETION_SLA_DAYS,
				'official_privacy_contact_email'  => AHA_LP_OFFICIAL_EMAIL,
			),
		);
		return $this->vpc_config;
	}

	/**
	 * Resolve finite numeric recording retention TTL in days (strictly clamped 1..90, NEVER indefinite).
	 *
	 * @param int|null $override Optional shortcode override.
	 * @return int
	 */
	public function get_effective_ttl_days( ?int $override = null ): int {
		$config = $this->get_vpc_config();
		$policy = is_array( $config['policy_defaults'] ?? null ) ? $config['policy_defaults'] : array();
		$ttl    = null !== $override ? $override : (int) ( $policy['retention_ttl_days'] ?? AHA_LP_DEFAULT_TTL_DAYS );
		$max    = (int) ( $policy['retention_ttl_max_days'] ?? AHA_LP_MAX_TTL_DAYS );
		if ( $max < 1 || $max > 90 ) {
			$max = 90;
		}
		if ( $ttl < 1 ) {
			$ttl = AHA_LP_DEFAULT_TTL_DAYS;
		}
		return min( $ttl, $max );
	}

	/**
	 * Load D-LEGAL-002 tutor age-gate configuration from companion JSON file or safe fallback.
	 *
	 * @return array<string, mixed>
	 */
	public function get_tutor_config(): array {
		if ( null !== $this->tutor_config ) {
			return $this->tutor_config;
		}

		$path = __DIR__ . '/tutor-age-gate-config.json';
		if ( is_readable( $path ) ) {
			$raw = file_get_contents( $path );
			if ( is_string( $raw ) ) {
				$decoded = json_decode( $raw, true );
				if ( is_array( $decoded ) && isset( $decoded['modes'] ) && is_array( $decoded['modes'] ) ) {
					$this->tutor_config = $decoded;
					return $this->tutor_config;
				}
			}
		}

		$this->tutor_config = array(
			'schema_version' => '1.0.0',
			'decision_id'    => 'D-LEGAL-002',
			'active_mode'    => 'hold_under_18_pending_counsel_H1',
			'mode_aliases'   => array(
				'hold_under_18_pending_counsel_H1' => 'hold_under_18_pending_counsel_H1',
				'pending_counsel_18_plus_hold'     => 'hold_under_18_pending_counsel_H1',
				'volunteer_scholarship'            => 'volunteer_scholarship',
				'volunteer_service_hours'          => 'volunteer_scholarship',
				'OPTION_A_VOLUNTEER_SCHOLARSHIP'   => 'volunteer_scholarship',
				'w2_working_papers'                => 'w2_working_papers',
				'OPTION_B_W2_WORKING_PAPERS'       => 'w2_working_papers',
				'contractor_18_plus'               => 'contractor_18_plus',
				'OPTION_C_CONTRACTOR_18_PLUS'      => 'contractor_18_plus',
			),
			'modes'          => array(
				'hold_under_18_pending_counsel_H1' => array(
					'wp_shortcode_key'                => 'pending_counsel_18_plus_hold',
					'minimum_applicant_age'           => 18,
					'allows_under_18_intake'          => false,
					'allows_under_18_paid_contractor' => false,
					'requires_h1_unlock_to_activate'  => false,
					'requires_parental_consent'       => false,
					'requires_working_papers'         => false,
					'requires_checkr_background_check'=> true,
					'ui_badge_text'                   => 'H1 Counsel Review Hold — 18+ Adult Inquiries Only',
					'ui_notice_en'                    => 'Under-18 student mentor onboarding is paused pending External Licensed Counsel review under Governance Gate H1 (D-LEGAL-002). Adult mentors aged 18+ may submit an inquiry below.',
					'rejection_message_under_min_age' => 'Onboarding for applicants under age 18 is currently paused pending External Licensed Counsel review. Contact Info@ahalearninginc.org for updates.',
				),
			),
		);
		return $this->tutor_config;
	}

	/**
	 * Resolve active D-LEGAL-002 canonical mode key, enforcing H1 lock for any under-18 mode.
	 *
	 * @param string $requested_mode Optional shortcode attribute mode.
	 * @return array<string, mixed>
	 */
	public function resolve_active_tutor_mode( string $requested_mode = '' ): array {
		$config  = $this->get_tutor_config();
		$aliases = is_array( $config['mode_aliases'] ?? null ) ? $config['mode_aliases'] : array();
		$modes   = is_array( $config['modes'] ?? null ) ? $config['modes'] : array();

		$raw_mode = $requested_mode;
		if ( '' === $raw_mode && defined( 'AHA_LP_TUTOR_AGE_MODE' ) ) {
			$raw_mode = (string) constant( 'AHA_LP_TUTOR_AGE_MODE' );
		}
		if ( '' === $raw_mode ) {
			$opt_mode = get_option( 'aha_lp_tutor_age_mode', '' );
			if ( is_string( $opt_mode ) && '' !== $opt_mode ) {
				$raw_mode = $opt_mode;
			}
		}
		if ( '' === $raw_mode ) {
			$raw_mode = (string) ( $config['active_mode'] ?? 'hold_under_18_pending_counsel_H1' );
		}

		$canonical = $aliases[ $raw_mode ] ?? 'hold_under_18_pending_counsel_H1';
		$mode_def  = $modes[ $canonical ] ?? $modes['hold_under_18_pending_counsel_H1'];

		// HARD STOP GATE H1 enforcement: never allow under-18 onboarding until counsel unlocks H1.
		if ( ! $this->is_h1_counsel_approved() && ! empty( $mode_def['requires_h1_unlock_to_activate'] ) ) {
			$canonical = 'hold_under_18_pending_counsel_H1';
			$mode_def  = $modes[ $canonical ];
		}

		$mode_def['canonical_key'] = $canonical;
		return $mode_def;
	}

	/**
	 * Handle server-side POST submissions for both compliance shortcodes.
	 */
	public function handle_compliance_form_submissions(): void {
		if ( 'POST' !== strtoupper( (string) ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) ) {
			return;
		}
		if ( isset( $_POST['aha_lp_action'] ) ) {
			$action = sanitize_key( wp_unslash( (string) $_POST['aha_lp_action'] ) );
			if ( 'submit_vpc_consent' === $action ) {
				$this->process_vpc_consent_submission();
			} elseif ( 'submit_tutor_application' === $action ) {
				$this->process_tutor_application_submission();
			}
		}
	}

	/**
	 * Validate and persist a Pre-Classroom VPC Recording Consent record.
	 */
	private function process_vpc_consent_submission(): void {
		$nonce = isset( $_POST['aha_vpc_nonce'] ) ? sanitize_text_field( wp_unslash( (string) $_POST['aha_vpc_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'aha_lp_vpc_consent_submit' ) ) {
			$this->vpc_feedback = array(
				'type'    => 'error',
				'message' => 'Security verification failed. Please refresh the page and submit your parental consent again.',
			);
			return;
		}

		$parent_name  = sanitize_text_field( wp_unslash( (string) ( $_POST['parent_full_name'] ?? '' ) ) );
		$relationship = sanitize_key( wp_unslash( (string) ( $_POST['parent_relationship'] ?? '' ) ) );
		$parent_email = sanitize_email( wp_unslash( (string) ( $_POST['parent_email'] ?? '' ) ) );
		$parent_phone = sanitize_text_field( wp_unslash( (string) ( $_POST['parent_phone'] ?? '' ) ) );
		$jurisdiction = sanitize_text_field( wp_unslash( (string) ( $_POST['parent_jurisdiction'] ?? '' ) ) );
		$student_name = sanitize_text_field( wp_unslash( (string) ( $_POST['student_first_name'] ?? '' ) ) );
		$age_bracket  = sanitize_key( wp_unslash( (string) ( $_POST['student_age_bracket'] ?? '' ) ) );
		$grade_level  = sanitize_text_field( wp_unslash( (string) ( $_POST['student_grade_level'] ?? '' ) ) );
		$track        = sanitize_key( wp_unslash( (string) ( $_POST['program_track'] ?? '' ) ) );
		$signature    = sanitize_text_field( wp_unslash( (string) ( $_POST['electronic_signature'] ?? '' ) ) );
		$ttl_override = isset( $_POST['requested_ttl_days'] ) ? absint( $_POST['requested_ttl_days'] ) : null;

		$valid_relationships = array( 'parent', 'legal_guardian' );
		$valid_age_brackets  = array( 'under_13', '13_to_15', '16_to_17' );
		$valid_tracks        = array( 'homework_hero_local_na', 'homework_hero_global_cn', 'elite_edge_local_na', 'elite_edge_global_cn' );

		$required_checks = array(
			'confirm_adult_18_plus',
			'ack_live_recording',
			'ack_safeguarding_only',
			'ack_retention_ttl',
			'ack_no_ad_or_ai',
			'ack_no_redistribution',
		);

		foreach ( $required_checks as $check_field ) {
			if ( empty( $_POST[ $check_field ] ) ) {
				$this->vpc_feedback = array(
					'type'    => 'error',
					'message' => 'All parent/guardian consent acknowledgments are required before Course Pod classroom scheduling can be unlocked.',
				);
				return;
			}
		}

		if (
			strlen( $parent_name ) < 2
			|| ! in_array( $relationship, $valid_relationships, true )
			|| ! is_email( $parent_email )
			|| strlen( $parent_phone ) < 7
			|| strlen( $jurisdiction ) < 2
			|| '' === $student_name
			|| ! in_array( $age_bracket, $valid_age_brackets, true )
			|| '' === $grade_level
			|| ! in_array( $track, $valid_tracks, true )
			|| strlen( $signature ) < 2
		) {
			$this->vpc_feedback = array(
				'type'    => 'error',
				'message' => 'Please complete all required parent/guardian, student, program track, and electronic signature fields.',
			);
			return;
		}

		$ttl_days  = $this->get_effective_ttl_days( ( null !== $ttl_override && $ttl_override > 0 ) ? $ttl_override : null );
		$now_utc   = gmdate( 'Y-m-d\TH:i:s\Z' );
		$record_id = 'VPC-' . gmdate( 'Ymd' ) . '-' . strtoupper( wp_generate_password( 8, false, false ) );
		$raw_ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '0.0.0.0';
		$ip_hash   = hash( 'sha256', wp_salt( 'auth' ) . '|' . $raw_ip );
		$ua        = isset( $_SERVER['HTTP_USER_AGENT'] ) ? substr( sanitize_text_field( wp_unslash( (string) $_SERVER['HTTP_USER_AGENT'] ) ), 0, 200 ) : '';

		$record = array(
			'consent_record_id'              => $record_id,
			'schema_version'                 => '1.0.0',
			'counsel_slot_version'           => $this->is_h1_counsel_approved() ? 'H1-COUNSEL-APPROVED-1.0' : 'H1-PENDING-STAGING',
			'parent_guardian'                => array(
				'full_name'               => $parent_name,
				'relationship'            => $relationship,
				'email'                   => $parent_email,
				'phone'                   => $parent_phone,
				'jurisdiction'            => $jurisdiction,
				'confirmed_adult_18_plus' => true,
			),
			'student'                        => array(
				'first_name'  => $student_name,
				'age_bracket' => $age_bracket,
				'grade_level' => $grade_level,
			),
			'program_track'                  => $track,
			'recording_consent_attestations' => array(
				'acknowledge_100_percent_live_recording'              => true,
				'acknowledge_safeguarding_and_qa_purpose_only'        => true,
				'acknowledge_finite_retention_ttl_and_deletion_rights'=> true,
				'acknowledge_no_ad_tech_or_ai_training_use'           => true,
				'acknowledge_no_unauthorized_redistribution'          => true,
				'electronic_signature_full_name'                      => $signature,
			),
			'retention_policy_snapshot'      => array(
				'retention_ttl_days'               => $ttl_days,
				'indefinite_retention_prohibited'  => true,
				'parent_deletion_request_sla_days' => AHA_LP_DELETION_SLA_DAYS,
				'auto_purge_enabled'               => true,
			),
			'verification'                   => array(
				'method'              => 'signed_electronic_consent_plus_parent_email_confirmation',
				'verified_at_utc'     => $now_utc,
				'submitter_ip_sha256' => $ip_hash,
				'user_agent_summary'  => $ua,
			),
			'audit_metadata'                 => array(
				'created_at_utc'            => $now_utc,
				'recording_purge_basis'     => 'session_date_plus_retention_ttl_days',
				'storage_processor'         => 'Course Pod + Ahalearning Inc. Coordinator Vault',
				'revoked_at_utc'            => null,
				'deletion_requested_at_utc' => null,
				'deletion_completed_at_utc' => null,
			),
		);

		$post_id = wp_insert_post(
			array(
				'post_type'   => 'aha_vpc_consent',
				'post_status' => 'private',
				'post_title'  => $record_id . ' — ' . $parent_name . ' (' . $track . ')',
			),
			true
		);

		if ( is_wp_error( $post_id ) ) {
			$this->vpc_feedback = array(
				'type'    => 'error',
				'message' => 'Unable to store parental consent record at this time. Please email ' . AHA_LP_OFFICIAL_EMAIL . ' for coordinator assistance.',
			);
			return;
		}

		update_post_meta( (int) $post_id, '_aha_vpc_record_id', $record_id );
		update_post_meta( (int) $post_id, '_aha_vpc_retention_ttl_days', $ttl_days );
		update_post_meta( (int) $post_id, '_aha_vpc_parent_email', $parent_email );
		update_post_meta( (int) $post_id, '_aha_vpc_record_json', wp_json_encode( $record ) );

		// Set an HMAC-signed verification cookie valid for 24 hours so the Course Pod link unlocks for this guardian session.
		$token_payload = $record_id . '|' . ( time() + DAY_IN_SECONDS );
		$token_sig     = hash_hmac( 'sha256', $token_payload, wp_salt( 'auth' ) );
		$cookie_value  = $token_payload . '|' . $token_sig;

		if ( ! headers_sent() ) {
			setcookie(
				AHA_LP_VPC_COOKIE_NAME,
				$cookie_value,
				array(
					'expires'  => time() + DAY_IN_SECONDS,
					'path'     => '/',
					'secure'   => is_ssl(),
					'httponly' => true,
					'samesite' => 'Lax',
				)
			);
		}
		$_COOKIE[ AHA_LP_VPC_COOKIE_NAME ] = $cookie_value;

		$this->vpc_feedback = array(
			'type'      => 'success',
			'record_id' => $record_id,
			'message'   => 'Parent/Guardian VPC Recording Consent recorded (Reference: ' . $record_id . '; Finite Recording Retention Cap: ' . $ttl_days . ' days). Course Pod classroom scheduling is now unlocked below.',
		);
	}

	/**
	 * Verify whether the current visitor holds a valid HMAC-signed VPC verification cookie.
	 *
	 * @return string|null Valid VPC record ID if verified, else null.
	 */
	private function get_verified_vpc_record_id(): ?string {
		if ( ! empty( $this->vpc_feedback['record_id'] ) ) {
			return (string) $this->vpc_feedback['record_id'];
		}
		if ( empty( $_COOKIE[ AHA_LP_VPC_COOKIE_NAME ] ) ) {
			return null;
		}
		$parts = explode( '|', sanitize_text_field( wp_unslash( (string) $_COOKIE[ AHA_LP_VPC_COOKIE_NAME ] ) ) );
		if ( 3 !== count( $parts ) ) {
			return null;
		}
		list( $record_id, $expires, $sig ) = $parts;
		if ( (int) $expires < time() ) {
			return null;
		}
		$expected = hash_hmac( 'sha256', $record_id . '|' . $expires, wp_salt( 'auth' ) );
		if ( ! hash_equals( $expected, $sig ) ) {
			return null;
		}
		return $record_id;
	}

	/**
	 * Shortcode [aha_vpc_recording_gate]: Enforces Pre-Classroom VPC Recording Consent before
	 * revealing the Course Pod classroom link.
	 *
	 * Attributes:
	 *   - classroom_url: Target Course Pod scheduling or classroom intake URL.
	 *   - track:         Optional pre-selected program track key.
	 *   - ttl_days:      Finite numeric retention TTL in days (clamped 1..90).
	 *
	 * @param array<string, mixed> $atts Shortcode attributes.
	 * @return string
	 */
	public function render_vpc_recording_gate_shortcode( $atts ): string {
		$atts = shortcode_atts(
			array(
				'classroom_url' => 'https://ahalearninginc.org/register?program=learning-peers',
				'track'         => 'homework_hero_local_na',
				'ttl_days'      => '',
			),
			is_array( $atts ) ? $atts : array(),
			'aha_vpc_recording_gate'
		);

		$classroom_url = esc_url( (string) $atts['classroom_url'] );
		$default_track = sanitize_key( (string) $atts['track'] );
		$ttl_override  = '' !== (string) $atts['ttl_days'] ? absint( $atts['ttl_days'] ) : null;
		$ttl_days      = $this->get_effective_ttl_days( $ttl_override );
		$verified_id   = $this->get_verified_vpc_record_id();
		$h1_approved   = $this->is_h1_counsel_approved();

		ob_start();
		?>
		<section class="aha-lp-vpc-gate" id="aha-vpc-recording-gate" data-counsel-lock="<?php echo $h1_approved ? 'H1-APPROVED' : 'H1-PENDING'; ?>" data-legal-slot="vpc_recording_consent_and_ttl" style="border:1px solid #143D30;background:#F8F6F0;padding:1.5rem;border-radius:10px;margin:1.5rem 0;">
			<h2 style="margin-top:0;color:#143D30;">Pre-Classroom VPC Recording Consent &amp; Course Pod Onboarding Gate</h2>
			<?php if ( ! $h1_approved ) : ?>
				<div class="aha-lp-counsel-banner" role="note" style="background:#FFF8E7;border-left:4px solid #C8A252;padding:0.85rem 1rem;margin-bottom:1rem;color:#143D30;">
					<strong>Governance Gate H1 Notice (D-LEGAL-003):</strong> Final binding statutory wording and exact numeric recording retention schedule are pending External Licensed Counsel sign-off in <code>gates/h1-counsel-signoff.json</code>. Staging enforces a strict finite <strong><?php echo esc_html( (string) $ttl_days ); ?>-day</strong> maximum retention cap (indefinite retention prohibited) and <strong>&le; <?php echo esc_html( (string) AHA_LP_DELETION_SLA_DAYS ); ?>-day</strong> parent deletion SLA.
				</div>
			<?php endif; ?>

			<?php if ( null !== $this->vpc_feedback ) : ?>
				<div role="alert" style="padding:0.9rem 1rem;border-radius:6px;margin-bottom:1rem;background:<?php echo 'success' === $this->vpc_feedback['type'] ? '#E6F4EE' : '#FDECEC'; ?>;border:1px solid <?php echo 'success' === $this->vpc_feedback['type'] ? '#143D30' : '#A61B1B'; ?>;">
					<?php echo esc_html( $this->vpc_feedback['message'] ); ?>
				</div>
			<?php endif; ?>

			<?php if ( null !== $verified_id ) : ?>
				<div class="aha-lp-vpc-unlocked" style="background:#E6F4EE;border:2px solid #143D30;padding:1.25rem;border-radius:8px;">
					<p style="margin:0 0 0.75rem 0;color:#143D30;"><strong>Parent/Guardian VPC Recording Consent Verified</strong> (Reference: <code><?php echo esc_html( $verified_id ); ?></code>)</p>
					<p style="margin:0 0 1rem 0;">Live Course Pod sessions are recorded strictly for child safety and instructional quality assurance, automatically purged after <strong><?php echo esc_html( (string) $ttl_days ); ?> days</strong> (never retained indefinitely), and may be deleted upon parent request within <strong>&le; <?php echo esc_html( (string) AHA_LP_DELETION_SLA_DAYS ); ?> calendar days</strong> via <a href="mailto:<?php echo esc_attr( AHA_LP_OFFICIAL_EMAIL ); ?>"><?php echo esc_html( AHA_LP_OFFICIAL_EMAIL ); ?></a>.</p>
					<p style="margin:0;">
						<a href="<?php echo $classroom_url; ?>" class="aha-lp-classroom-cta" style="display:inline-block;background:#143D30;color:#FFFFFF;padding:0.75rem 1.25rem;border-radius:6px;text-decoration:none;font-weight:700;">Proceed to Course Pod Classroom Scheduling</a>
					</p>
				</div>
			<?php else : ?>
				<p style="color:#143D30;">To protect K–12 students, Course Pod classroom scheduling remains locked until an adult Parent or Legal Guardian (18+) acknowledges 100% live session recording for child safety and confirms our finite <strong><?php echo esc_html( (string) $ttl_days ); ?>-day</strong> automated retention cap.</p>
				<form method="post" action="#aha-vpc-recording-gate" class="aha-lp-vpc-form">
					<?php wp_nonce_field( 'aha_lp_vpc_consent_submit', 'aha_vpc_nonce' ); ?>
					<input type="hidden" name="aha_lp_action" value="submit_vpc_consent" />
					<input type="hidden" name="requested_ttl_days" value="<?php echo esc_attr( (string) $ttl_days ); ?>" />

					<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.9rem;margin-bottom:1rem;">
						<label>Parent / Legal Guardian Full Name *<br /><input type="text" name="parent_full_name" required maxlength="120" style="width:100%;" /></label>
						<label>Relationship *<br />
							<select name="parent_relationship" required style="width:100%;">
								<option value="parent">Parent</option>
								<option value="legal_guardian">Legal Guardian</option>
							</select>
						</label>
						<label>Parent Email *<br /><input type="email" name="parent_email" required maxlength="180" style="width:100%;" /></label>
						<label>Parent Phone *<br /><input type="tel" name="parent_phone" required maxlength="32" style="width:100%;" /></label>
						<label>Guardian State / Country *<br /><input type="text" name="parent_jurisdiction" required maxlength="80" placeholder="New Jersey, USA" style="width:100%;" /></label>
						<label>Student First Name *<br /><input type="text" name="student_first_name" required maxlength="80" style="width:100%;" /></label>
						<label>Student Age Bracket *<br />
							<select name="student_age_bracket" required style="width:100%;">
								<option value="under_13">Under 13</option>
								<option value="13_to_15">Ages 13–15</option>
								<option value="16_to_17">Ages 16–17</option>
							</select>
						</label>
						<label>Student Grade Level *<br /><input type="text" name="student_grade_level" required maxlength="24" placeholder="Grade 5" style="width:100%;" /></label>
						<label>Learning Peers Track *<br />
							<select name="program_track" required style="width:100%;">
								<option value="homework_hero_local_na" <?php selected( $default_track, 'homework_hero_local_na' ); ?>>Homework Hero — Local Support (North America)</option>
								<option value="homework_hero_global_cn" <?php selected( $default_track, 'homework_hero_global_cn' ); ?>>Homework Hero — Global Connection (China)</option>
								<option value="elite_edge_local_na" <?php selected( $default_track, 'elite_edge_local_na' ); ?>>THE Elite Edge — Local Support (North America)</option>
								<option value="elite_edge_global_cn" <?php selected( $default_track, 'elite_edge_global_cn' ); ?>>THE Elite Edge — Global Connection (China)</option>
							</select>
						</label>
					</div>

					<fieldset style="border:1px solid #C8A252;padding:1rem;border-radius:6px;margin-bottom:1rem;background:#FFFFFF;">
						<legend style="font-weight:700;color:#143D30;padding:0 0.4rem;">Mandatory Parent/Guardian Recording Consent Attestations</legend>
						<p><label><input type="checkbox" name="confirm_adult_18_plus" value="1" required /> I confirm I am at least 18 years old and the Parent or Legal Guardian authorized to enroll this student.</label></p>
						<p><label><input type="checkbox" name="ack_live_recording" value="1" required /> I consent to 100% live audio and video recording of my student's 1-on-1 Course Pod mentoring sessions.</label></p>
						<p><label><input type="checkbox" name="ack_safeguarding_only" value="1" required /> I understand recordings are used exclusively for child safety safeguarding, instructional quality assurance, and dispute resolution.</label></p>
						<p><label><input type="checkbox" name="ack_retention_ttl" value="1" required /> I acknowledge recordings are automatically purged after <strong><?php echo esc_html( (string) $ttl_days ); ?> days</strong> (never stored indefinitely), and I may request earlier deletion at <a href="mailto:<?php echo esc_attr( AHA_LP_OFFICIAL_EMAIL ); ?>"><?php echo esc_html( AHA_LP_OFFICIAL_EMAIL ); ?></a> (processed within &le; <?php echo esc_html( (string) AHA_LP_DELETION_SLA_DAYS ); ?> calendar days).</label></p>
						<p><label><input type="checkbox" name="ack_no_ad_or_ai" value="1" required /> I acknowledge Ahalearning Inc. prohibits using student recordings for advertising, profiling, commercial resale, or third-party AI model training.</label></p>
						<p><label><input type="checkbox" name="ack_no_redistribution" value="1" required /> I agree neither my household nor my student will record, repost, or redistribute mentoring sessions without written authorization.</label></p>
					</fieldset>

					<p>
						<label>Parent / Legal Guardian Electronic Signature (Type Full Legal Name) *<br />
							<input type="text" name="electronic_signature" required maxlength="120" style="width:100%;max-width:420px;" />
						</label>
					</p>
					<p style="margin-bottom:0;">
						<button type="submit" style="background:#143D30;color:#FFFFFF;border:none;padding:0.8rem 1.4rem;border-radius:6px;font-weight:700;cursor:pointer;">Submit Parent VPC Consent &amp; Unlock Classroom Scheduling</button>
					</p>
				</form>
			<?php endif; ?>
		</section>
		<?php
		return (string) ob_get_clean();
	}

	/**
	 * Validate and persist a D-LEGAL-002 governed Mentor Application / Inquiry submission.
	 */
	private function process_tutor_application_submission(): void {
		$nonce = isset( $_POST['aha_tutor_nonce'] ) ? sanitize_text_field( wp_unslash( (string) $_POST['aha_tutor_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'aha_lp_tutor_application_submit' ) ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => 'Security verification failed. Please reload the page and resubmit your application.',
			);
			return;
		}

		$requested_mode = sanitize_text_field( wp_unslash( (string) ( $_POST['requested_mode'] ?? '' ) ) );
		$mode           = $this->resolve_active_tutor_mode( $requested_mode );
		$min_age        = (int) ( $mode['minimum_applicant_age'] ?? 18 );

		$full_name = sanitize_text_field( wp_unslash( (string) ( $_POST['applicant_full_name'] ?? '' ) ) );
		$email     = sanitize_email( wp_unslash( (string) ( $_POST['applicant_email'] ?? '' ) ) );
		$age       = absint( $_POST['applicant_age'] ?? 0 );
		$state     = sanitize_text_field( wp_unslash( (string) ( $_POST['applicant_state'] ?? '' ) ) );
		$track     = sanitize_key( wp_unslash( (string) ( $_POST['preferred_track'] ?? '' ) ) );

		if ( strlen( $full_name ) < 2 || ! is_email( $email ) || strlen( $state ) < 2 ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => 'Please enter your full name, valid email address, and state or country of residence.',
			);
			return;
		}

		// Hard D-LEGAL-002 age-gate enforcement (server-side).
		if ( $age < $min_age ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => (string) ( $mode['rejection_message_under_min_age'] ?? 'Applicants must meet the active minimum age requirement.' ),
			);
			return;
		}

		// Hard invariant: minors under 18 are NEVER permitted in contractor or H1-locked modes.
		if ( $age < 18 && ( empty( $mode['allows_under_18_intake'] ) || ! $this->is_h1_counsel_approved() ) ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => 'Under-18 mentor onboarding is currently paused pending External Licensed Counsel sign-off under Governance Gate H1 (D-LEGAL-002).',
			);
			return;
		}

		$parent_guardian_name  = sanitize_text_field( wp_unslash( (string) ( $_POST['guardian_name'] ?? '' ) ) );
		$parent_guardian_email = sanitize_email( wp_unslash( (string) ( $_POST['guardian_email'] ?? '' ) ) );

		if ( $age < 18 && ! empty( $mode['requires_parental_consent'] ) ) {
			if ( strlen( $parent_guardian_name ) < 2 || ! is_email( $parent_guardian_email ) || empty( $_POST['ack_parental_consent'] ) ) {
				$this->tutor_feedback = array(
					'type'    => 'error',
					'message' => 'Parent or legal guardian name, email, and consent acknowledgment are required for applicants aged 14–17.',
				);
				return;
			}
		}

		if ( $age < 18 && ! empty( $mode['requires_working_papers'] ) && empty( $_POST['ack_working_papers'] ) ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => 'W-2 youth employment requires state Working Papers (NJ MyWorkingPapers / NY Employment Certificate) and strict FLSA hour/time-of-day compliance.',
			);
			return;
		}

		if ( $age >= 18 && ! empty( $mode['requires_checkr_background_check'] ) && empty( $_POST['ack_checkr_screening'] ) ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => 'Adult mentor applicants (18+) must acknowledge mandatory Checkr background screening.',
			);
			return;
		}

		$inquiry_id = 'MNT-' . gmdate( 'Ymd' ) . '-' . strtoupper( wp_generate_password( 6, false, false ) );
		$post_id    = wp_insert_post(
			array(
				'post_type'   => 'aha_tutor_inquiry',
				'post_status' => 'private',
				'post_title'  => $inquiry_id . ' — ' . $full_name . ' (' . (string) $mode['canonical_key'] . ')',
			),
			true
		);

		if ( is_wp_error( $post_id ) ) {
			$this->tutor_feedback = array(
				'type'    => 'error',
				'message' => 'Unable to submit your inquiry right now. Please email ' . AHA_LP_OFFICIAL_EMAIL . '.',
			);
			return;
		}

		update_post_meta(
			(int) $post_id,
			'_aha_tutor_inquiry_json',
			wp_json_encode(
				array(
					'inquiry_id'             => $inquiry_id,
					'decision_id'            => 'D-LEGAL-002',
					'active_mode'            => (string) $mode['canonical_key'],
					'applicant_full_name'    => $full_name,
					'applicant_email'        => $email,
					'applicant_age'          => $age,
					'applicant_state'        => $state,
					'preferred_track'        => $track,
					'guardian_name'          => $age < 18 ? $parent_guardian_name : null,
					'guardian_email'         => $age < 18 ? $parent_guardian_email : null,
					'submitted_at_utc'       => gmdate( 'Y-m-d\TH:i:s\Z' ),
					'h1_counsel_gate_status' => $this->is_h1_counsel_approved() ? 'APPROVED_BY_COUNSEL' : 'PENDING_COUNSEL_SIGNOFF',
				)
			)
		);

		$this->tutor_feedback = array(
			'type'       => 'success',
			'inquiry_id' => $inquiry_id,
			'message'    => 'Mentor inquiry received (Reference: ' . $inquiry_id . '). Our Learning Peers coordinator will follow up from ' . AHA_LP_OFFICIAL_EMAIL . '.',
		);
	}

	/**
	 * Shortcode [aha_tutor_application]: Renders D-LEGAL-002 governed mentor application form.
	 *
	 * Attributes:
	 *   - mode: Optional override (pending_counsel_18_plus_hold | volunteer_service_hours | w2_working_papers | contractor_18_plus).
	 *           Under-18 modes are automatically held at pending_counsel_18_plus_hold until H1 is approved.
	 *
	 * @param array<string, mixed> $atts Shortcode attributes.
	 * @return string
	 */
	public function render_tutor_application_shortcode( $atts ): string {
		$atts = shortcode_atts(
			array(
				'mode' => '',
			),
			is_array( $atts ) ? $atts : array(),
			'aha_tutor_application'
		);

		$mode        = $this->resolve_active_tutor_mode( sanitize_text_field( (string) $atts['mode'] ) );
		$min_age     = (int) ( $mode['minimum_applicant_age'] ?? 18 );
		$h1_approved = $this->is_h1_counsel_approved();
		$wp_key      = (string) ( $mode['wp_shortcode_key'] ?? 'pending_counsel_18_plus_hold' );

		ob_start();
		?>
		<section class="aha-lp-tutor-gate" id="aha-tutor-application" data-decision-id="D-LEGAL-002" data-tutor-mode="<?php echo esc_attr( $wp_key ); ?>" data-counsel-lock="<?php echo $h1_approved ? 'H1-APPROVED' : 'H1-PENDING'; ?>" data-legal-slot="minor_tutor_eligibility_clause" style="border:1px solid #143D30;background:#FFFFFF;padding:1.5rem;border-radius:10px;margin:1.5rem 0;">
			<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
				<h2 style="margin:0;color:#143D30;">Learning Peers Mentor Application</h2>
				<span style="background:#F8F6F0;border:1px solid #C8A252;color:#143D30;padding:0.25rem 0.65rem;border-radius:999px;font-size:0.85rem;font-weight:700;">
					<?php echo esc_html( (string) ( $mode['ui_badge_text'] ?? '18+ Adult Inquiries Only' ) ); ?>
				</span>
			</div>

			<div role="note" style="background:#FFF8E7;border-left:4px solid #C8A252;padding:0.85rem 1rem;margin-bottom:1rem;color:#143D30;">
				<?php echo esc_html( (string) ( $mode['ui_notice_en'] ?? '' ) ); ?>
			</div>

			<?php if ( null !== $this->tutor_feedback ) : ?>
				<div role="alert" style="padding:0.9rem 1rem;border-radius:6px;margin-bottom:1rem;background:<?php echo 'success' === $this->tutor_feedback['type'] ? '#E6F4EE' : '#FDECEC'; ?>;border:1px solid <?php echo 'success' === $this->tutor_feedback['type'] ? '#143D30' : '#A61B1B'; ?>;">
					<?php echo esc_html( $this->tutor_feedback['message'] ); ?>
				</div>
			<?php endif; ?>

			<form method="post" action="#aha-tutor-application">
				<?php wp_nonce_field( 'aha_lp_tutor_application_submit', 'aha_tutor_nonce' ); ?>
				<input type="hidden" name="aha_lp_action" value="submit_tutor_application" />
				<input type="hidden" name="requested_mode" value="<?php echo esc_attr( $wp_key ); ?>" />

				<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.9rem;margin-bottom:1rem;">
					<label>Full Name *<br /><input type="text" name="applicant_full_name" required maxlength="120" style="width:100%;" /></label>
					<label>Email Address *<br /><input type="email" name="applicant_email" required maxlength="180" style="width:100%;" /></label>
					<label>Applicant Age (Minimum <?php echo esc_html( (string) $min_age ); ?>+) *<br /><input type="number" name="applicant_age" required min="<?php echo esc_attr( (string) $min_age ); ?>" max="99" style="width:100%;" /></label>
					<label>State / Country of Residence *<br /><input type="text" name="applicant_state" required maxlength="80" style="width:100%;" /></label>
					<label>Preferred Track *<br />
						<select name="preferred_track" required style="width:100%;">
							<option value="local_support_north_america">Local Support (North America)</option>
							<option value="global_connection_china">Global Connection (China)</option>
						</select>
					</label>
				</div>

				<?php if ( ! empty( $mode['allows_under_18_intake'] ) && $h1_approved ) : ?>
					<div style="background:#F8F6F0;border:1px solid #C8A252;padding:1rem;border-radius:6px;margin-bottom:1rem;">
						<p style="margin-top:0;font-weight:700;color:#143D30;">Parent / Legal Guardian Details (Required for Applicants Ages 14–17)</p>
						<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.9rem;">
							<label>Parent / Guardian Full Name<br /><input type="text" name="guardian_name" maxlength="120" style="width:100%;" /></label>
							<label>Parent / Guardian Email<br /><input type="email" name="guardian_email" maxlength="180" style="width:100%;" /></label>
						</div>
						<p style="margin-bottom:0;"><label><input type="checkbox" name="ack_parental_consent" value="1" /> Parent/guardian consent is authorized for minor participation under this counsel-approved track.</label></p>
						<?php if ( ! empty( $mode['requires_working_papers'] ) ) : ?>
							<p style="margin-bottom:0;"><label><input type="checkbox" name="ack_working_papers" value="1" /> I understand NJ MyWorkingPapers / NY Working Papers and FLSA 29 C.F.R. Part 570 hour and time-of-day limits apply to all W-2 youth mentors (no overnight China-timezone shifts for ages 14–15).</label></p>
						<?php endif; ?>
					</div>
				<?php endif; ?>

				<?php if ( ! empty( $mode['requires_checkr_background_check'] ) ) : ?>
					<p><label><input type="checkbox" name="ack_checkr_screening" value="1" required /> I confirm I am at least 18 years old and consent to Checkr background screening prior to mentoring K–12 students.</label></p>
				<?php endif; ?>

				<p style="margin-bottom:0;">
					<button type="submit" style="background:#143D30;color:#FFFFFF;border:none;padding:0.8rem 1.4rem;border-radius:6px;font-weight:700;cursor:pointer;">Submit Mentor Inquiry</button>
				</p>
			</form>
		</section>
		<?php
		return (string) ob_get_clean();
	}
}

AHA_LP_Compliance_Rescue::boot();
