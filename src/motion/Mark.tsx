/* Key words with a marker behind them, one stroke a word so it follows a wrapped line. */
export function Mark({ children }: { children: string }) {
  return (
    <>
      {children.split(' ').map((word, i, words) => (
        <span key={i} className={`mk${i ? '' : ' first'}${i === words.length - 1 ? ' last' : ''}`}>
          <i />
          {word}
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </>
  )
}
