import { REVIEWS } from '../data/reviews.js';

const PLACEHOLDERS = [{ placeholder: true }, { placeholder: true }, { placeholder: true }];

const initialsOf = (name) =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** What other people say about me. Edit src/data/reviews.js to add real reviews. */
export default function Reviews({ go }) {
  const items = REVIEWS.length ? REVIEWS : PLACEHOLDERS;

  return (
    <div>
      <p className="ti">{'> cat testimonials.log'}</p>
      <div className="sum">
        <span>{REVIEWS.length} REVIEWS</span>
      </div>

      <div className="rvg">
        {items.map((review, i) => {
          const stars = review.stars || 5;
          return (
            <article
              key={i}
              className={`rv fx${review.placeholder ? ' ph' : ''}`}
              style={{ '--d': `${i * 0.1}s` }}
            >
              <div
                className="stars"
                aria-label={review.placeholder ? 'Rating placeholder' : `${stars} out of 5 stars`}
              >
                {review.placeholder ? '☆☆☆☆☆' : '★'.repeat(stars) + '☆'.repeat(5 - stars)}
              </div>
              <p className="qt">
                {review.placeholder
                  ? 'Add what this person said about working with you.'
                  : review.quote}
              </p>
              <div className="who">
                <span className="ini">{review.placeholder ? '?' : initialsOf(review.name)}</span>
                <span>
                  <b>{review.placeholder ? '[Reviewer name]' : review.name}</b>
                  <small>{review.placeholder ? '[Role · Company]' : review.role}</small>
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt" style={{ marginTop: 14 }}>
        Worked with me? I would love to hear from you.
      </p>
      <button className="bt go" onClick={() => go('contact')}>
        Write a review
      </button>
    </div>
  );
}
