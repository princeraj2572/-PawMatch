const PATHS = {
  discover: 'M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z',
  matches: 'M4 5h16v11H9l-5 4z',
  pets: 'M5 12.5a2 2.4 0 1 0 0-4.8 2 2.4 0 0 0 0 4.8zM9.5 8a2 2.6 0 1 0 0-5.2A2 2.6 0 0 0 9.5 8zM14.5 8a2 2.6 0 1 0 0-5.2 2 2.6 0 0 0 0 5.2zM19 12.5a2 2.4 0 1 0 0-4.8 2 2.4 0 0 0 0 4.8zM12 11c-3 0-6 3.500-6 6.500 0 2 1.500 3 3 3 1.200 0 2-.500 3-.500s1.800.500 3 .500c1.500 0 3-1 3-3 0-3-3-6.500-6-6.500z',
  pass: 'M6 6l12 12M18 6L6 18',
  like: 'M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z',
  send: 'M4 12l16-7-6 15-3-6z',
  back: 'M15 5l-7 7 7 7',
}

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  )
}
