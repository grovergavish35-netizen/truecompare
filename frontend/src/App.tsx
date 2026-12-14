import { phones } from './data/phoneLoader'

import {
  sources,
  claims,
  getClaimsByPhone,
  getEvidence,
} from './data/evidenceLoader'

import './App.css'

function App() {
  return (
    <main className="app">
      <h1>TrueCompare</h1>

      <p>Proof-first product comparison platform</p>

      <p>
        SAMPLE DATA — Not real product evidence
      </p>

      <h2>Data Architecture Status</h2>

      <p>Phone data: Loaded successfully</p>
      <p>Source data: Loaded successfully</p>
      <p>Claim data: Loaded successfully</p>

      <p>Total Phones: {phones.length}</p>
      <p>Total Sources: {sources.length}</p>
      <p>Total Claims: {claims.length}</p>

      <hr />

      {phones.map((phone) => {
        const phoneClaims = getClaimsByPhone(phone.id)

        const batteryEvidence = getEvidence(
          phone.id,
          'battery.capacityMah'
        )

        return (
          <section key={phone.id}>
            <h2>{phone.name}</h2>

            <p>Brand: {phone.brand}</p>

            <p>
              Price: ₹{phone.price.toLocaleString('en-IN')}
            </p>

            <p>
              Processor: {phone.performance.processor}
            </p>

            <p>RAM: {phone.performance.ramGB} GB</p>

            <p>
              Battery: {phone.battery.capacityMah} mAh
            </p>

            <p>
              Refresh Rate: {phone.display.refreshRateHz} Hz
            </p>

            <p>Total Claims: {phoneClaims.length}</p>

            <h3>Battery Evidence</h3>

            {batteryEvidence.map((evidence) => (
              <article key={evidence.id}>
                <p>Source: {evidence.source.name}</p>

                <p>Source Type: {evidence.source.type}</p>

                <p>Claimed Value: {evidence.value} mAh</p>

                <p>Quote: {evidence.exactQuote}</p>

                <p>
                  Disclosure: {evidence.source.disclosureStatus}
                </p>

                <p>Verification: UNVERIFIED (Sample)</p>

                <hr />
              </article>
            ))}
          </section>
        )
      })}
    </main>
  )
}

export default App