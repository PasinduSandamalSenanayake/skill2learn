import { useRef } from 'react';
import { setIn } from '@/lib/cv/data';
import { cropPhoto } from '@/lib/cv/files';
import { useCv } from './CvContext';
import { Checkbox } from './Fields';

export default function PhotoField() {
  const { cv, update, replaceCv, say } = useCv();
  const photo = cv.personal.photo;
  const fileInput = useRef(null);
  const pickButton = useRef(null);

  async function choose(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    try {
      const data = await cropPhoto(file);
      update('personal.photo', data);
      update('personal.showPhoto', true);
    } catch {
      say('That photo couldn’t be opened. Try a JPG or PNG file.');
    }
    input.value = '';
  }

  function remove() {
    replaceCv(setIn(setIn(cv, 'personal.photo', ''), 'personal.showPhoto', false), 'Photo removed.');
    pickButton.current.focus();
  }

  return (
    <div className="cell wide photo">
      {/* eslint-disable-next-line @next/next/no-img-element -- the photo is data in the browser, not a file */}
      {photo && <img src={photo} alt="Your photo" />}
      <div className="photo-body">
        <span className="cell-title">Photo <i>optional</i></span>
        <p className="hint">Some employers and hiring systems prefer CVs without a photo.</p>
        <div className="photo-actions">
          <button type="button" className="btn btn-small" ref={pickButton} onClick={() => fileInput.current.click()}>
            {photo ? 'Change photo' : 'Choose photo'}
          </button>
          {photo && (
            <>
              <button type="button" className="btn btn-small btn-quiet" onClick={remove}>Remove photo</button>
              <Checkbox label="Show it on my CV" path="personal.showPhoto" />
            </>
          )}
        </div>
        <input type="file" ref={fileInput} id="photo-file" accept="image/*" onChange={choose} hidden />
      </div>
    </div>
  );
}
