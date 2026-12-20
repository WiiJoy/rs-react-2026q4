export function AboutPage() {
  return (
    <section className="about">
      <h1 className="page-title">About</h1>
      <p className="about-line">Author: WiiJoy — student of the RS School React course.</p>
      <p className="about-line">
        Course page:{' '}
        <a
          className="about-link"
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noreferrer"
        >
          RS School React
        </a>
      </p>
    </section>
  );
}
