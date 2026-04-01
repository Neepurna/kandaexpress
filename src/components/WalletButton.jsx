import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import s from './WalletButton.module.css'

export default function WalletButton() {
  return <WalletMultiButton className={s.btn} />
}
