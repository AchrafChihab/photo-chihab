import Camera from "./Camera";

/** The camera stands in front, between the two words of the name. */
export default function Logo() {
  return (
    <>
      <span className="mot">Photo</span>{" "}
      <Camera />{" "}
      <em className="mot">Chihab</em>
    </>
  );
}
