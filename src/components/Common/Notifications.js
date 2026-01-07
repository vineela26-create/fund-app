export default function Notifications({ alerts }) {
  return (
    <div>
      <h3>Notifications</h3>
      <ul>
        {alerts.map((a, i) => (
          <li key={i}>{a}</li>
        ))}
      </ul>
    </div>
  );
}
