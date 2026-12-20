/** Connect the shared Auth gate to the scoreboard. */
import { AuthGate } from '@terra-symposium/auth/docs/gate';
import '@terra-symposium/auth/docs/dialog.css';
import Scoreboard from './scoreboard';

export default function AccountGate(): React.JSX.Element {
  return <AuthGate>{({ user, signOut }) => <Scoreboard account={user} signOut={signOut} />}</AuthGate>;
}
