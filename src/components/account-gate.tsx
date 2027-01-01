/**
 * src/components/account-gate.tsx
 * Connects the shared Auth gate to the private scoreboard.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import { AuthGate } from '@terra-symposium/auth/docs/gate';
import Scoreboard from './scoreboard';

// STYLES
import '@terra-symposium/auth/docs/dialog.css';

/**
 * Renders the scoreboard within the shared account gate.
 *
 * @return The sign-in gate or the authenticated scoreboard.
 */
export default function AccountGate(): React.JSX.Element {
	return <AuthGate>{({ user, signOut }) => <Scoreboard account={user} signOut={signOut} />}</AuthGate>;
}
