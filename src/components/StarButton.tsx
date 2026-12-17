interface StarButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  hidden?: boolean;
}

export default function StarButton({
  children,
  onClick,
  hidden = false,
}: StarButtonProps) {
  return (
    <button
      type="button"
      className="star-button"
      onClick={onClick}
      hidden={hidden}
    >
      {children}
    </button>
  );
}
