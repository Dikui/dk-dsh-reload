/**
 * Host half of dk-dsh-reload.
 *
 * Deliberately empty. This bundle exists to test one client-side placement —
 * an action in the sidebar foot, directly above the account row — so the Host
 * registers nothing: no tool, no prompt section, no command, no model-visible
 * event. The title, description and detail document that describe this plugin
 * live in `locale/*.json` and `detail/`, which only the plugin pages of the
 * Desktop read; none of that text reaches a Session's context.
 *
 * @module dk-dsh-reload
 */

/** No Host-side contribution; the client half owns the whole feature. */
export function apply() {}
