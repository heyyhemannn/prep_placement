import { Link as RouterLink } from 'react-router-dom';
// App links take href like plain anchors and route inside the single-page app.
export default function Link({ href, ...rest }) {
  return <RouterLink to={href} {...rest} />;
}
