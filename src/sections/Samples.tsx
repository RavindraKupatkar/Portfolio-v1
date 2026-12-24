import { Cortex } from './Cortex.tsx'
import { Demo } from './RhbCase.tsx'

export function Samples() {
  return (
    <section id="samples" className="band grey">
      <div className="wrap">
        <h2>Work samples</h2>
        <p className="lede">Two small versions you can try. The data is made up and no AI is called.</p>
        <div id="rhb">
          <h3>Scenario Eval Harness</h3>
          <p>Pick a test customer, run the chat and see why it passes or fails.</p>
          <Demo />
        </div>
        <Cortex />
      </div>
    </section>
  )
}
