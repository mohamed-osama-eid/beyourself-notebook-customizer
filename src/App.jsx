import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { ArrowUpRight, Check, Copy, ImagePlus, RotateCcw, RotateCw, Upload, X } from "lucide-react";

const INSTAGRAM_URL = "https://ig.me/m/beeyourself317";

function Notebook({ size, binding, spiralPosition, frontImage, backImage, open, onToggle, paper, paperCount }) {
  const group = useRef();
  const coverPivot = useRef();
  const [frontTexture, setFrontTexture] = useState(null);
  const [backTexture, setBackTexture] = useState(null);
  const [w, h] = size === "A5" ? [2.35, 3.28] : [1.95, 2.75];
  // More paper sheets create a visibly thicker notebook in the 3D preview.
  const d = (size === "A5" ? 0.14 : 0.12) + Number(paperCount) * 0.0005;
  const isSpiral = binding === "Spiral-bound";
  const isTopSpiral = isSpiral && spiralPosition === "Top";

  useEffect(() => {
    let f, b;
    if (frontImage) {
      new THREE.TextureLoader().load(frontImage, t => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; setFrontTexture(t);
      });
    } else setFrontTexture(null);
    if (backImage) {
      new THREE.TextureLoader().load(backImage, t => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; setBackTexture(t);
      });
    } else setBackTexture(null);
    return () => { f?.dispose(); b?.dispose(); };
  }, [frontImage, backImage]);

  useFrame((_, delta) => {
    if (coverPivot.current) {
      const target = open ? (isTopSpiral ? Math.PI * 0.88 : -Math.PI * 0.88) : 0;
      const axis = isTopSpiral ? "x" : "y";
      coverPivot.current.rotation[axis] = THREE.MathUtils.damp(coverPivot.current.rotation[axis], target, 5, delta);
      coverPivot.current.rotation[axis === "x" ? "y" : "x"] = 0;
    }
  });

  const paperLines = useMemo(() => Array.from({ length: 17 }, (_, i) => -h/2 + 0.24 + i * ((h - 0.48) / 16)), [h]);

  return <group ref={group} rotation={[0.04, -0.18, 0.02]}>
    {/* page block */}
    <RoundedBox args={[w - 0.06, h - 0.06, d]} radius={0.035} smoothness={3} position={[0.015, 0, 0]}>
      <meshStandardMaterial color="#f8f6f0" roughness={0.94} />
    </RoundedBox>
    {/* visible page edges */}
    <mesh position={[0.01, 0, d/2 + 0.002]}>
      <planeGeometry args={[w - 0.18, h - 0.17]} />
      <meshStandardMaterial color="#fffdf8" roughness={1} />
    </mesh>
    {paperLines.map((y, i) => <mesh key={i} position={[0.02, y, d/2 + 0.004]}>
      <planeGeometry args={[w - 0.3, 0.004]} />
      <meshBasicMaterial color="#d7dce0" />
    </mesh>)}
    {/* back cover */}
    <RoundedBox args={[w, h, 0.075]} radius={0.045} smoothness={4} position={[0, 0, -d/2 - 0.045]}>
      <meshStandardMaterial color="#b9b0a3" roughness={0.85} />
    </RoundedBox>
    {backTexture && <mesh position={[0, 0, -d/2 - 0.083]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[w * 0.965, h * 0.975]} />
      <meshStandardMaterial map={backTexture} roughness={0.82} />
    </mesh>}
    {!backTexture && <Text position={[0, 0, -d/2 - 0.004]} rotation={[0, Math.PI, 0]} fontSize={0.15} color="#766f65" anchorX="center" anchorY="middle">BeYourself</Text>}
    {/* hinged front cover: left hinge for left spiral/hardcover, top hinge for top spiral */}
    <group ref={coverPivot} position={isTopSpiral ? [0, h/2, d/2 + 0.012] : [-w/2, 0, d/2 + 0.012]}>
      <group position={isTopSpiral ? [0, -h/2, 0] : [w/2, 0, 0]}>
        <RoundedBox args={[w, h, 0.085]} radius={0.045} smoothness={4} position={[0, 0, 0]}>
          <meshStandardMaterial color="#d5cabc" roughness={0.82} />
        </RoundedBox>
        {frontTexture && <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[w * 0.965, h * 0.975]} />
          <meshStandardMaterial map={frontTexture} roughness={0.82} />
        </mesh>}

      </group>
    </group>
    {/* spine / binding */}
    {!isSpiral && <RoundedBox args={[0.11, h, d + 0.11]} radius={0.035} smoothness={4} position={[-w/2 - 0.025, 0, 0]}>
      <meshStandardMaterial color="#a99f91" roughness={0.8} />
    </RoundedBox>}
    {isSpiral && Array.from({length: 13}, (_, i) => {
      const along = isTopSpiral
        ? -w/2 + 0.13 + i * ((w - 0.26) / 12)
        : -h/2 + 0.13 + i * ((h - 0.26) / 12);
      const position = isTopSpiral
        ? [along, h/2 + 0.085, 0.015]
        : [-w/2 - 0.085, along, 0.015];
      return <mesh key={i} position={position} rotation={isTopSpiral ? [0, Math.PI/2, 0] : [Math.PI/2, 0, 0]}>
        <torusGeometry args={[0.055, 0.012, 8, 18]} />
        <meshStandardMaterial color="#9a9a96" metalness={0.72} roughness={0.28} />
      </mesh>;
    })}
    {/* subtle front cover edge */}
    <mesh position={[0, 0, d/2 + 0.06]}>
      <planeGeometry args={[w * 0.94, h * 0.95]} />
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  </group>;
}

function Scene({ ...props }) {
  return <Canvas camera={{ position: [3.8, 2.8, 6.2], fov: 38 }} shadows dpr={[1, 1.5]} gl={{ preserveDrawingBuffer: true, antialias: true }}>
    <color attach="background" args={["#f6ecd9"]} />
    <ambientLight intensity={1.25} />
    <directionalLight position={[4, 6, 5]} intensity={2.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <Suspense fallback={null}>
      <Notebook {...props} />
      <ContactShadows position={[0, -1.82, 0]} opacity={0.28} scale={7} blur={2.8} far={4} />
      <Environment preset="studio" />
    </Suspense>
    <OrbitControls enablePan={false} minDistance={4.5} maxDistance={10} minPolarAngle={0.45} maxPolarAngle={2.35} />
  </Canvas>;
}

function App() {
  const [size, setSize] = useState("A5");
  const [binding, setBinding] = useState("Hardcover");
  const [spiralPosition, setSpiralPosition] = useState("Left");
  const [side, setSide] = useState("Front");
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [open, setOpen] = useState(false);
  const [paper, setPaper] = useState("Lined");
  const [paperCount, setPaperCount] = useState("50");
  const [notice, setNotice] = useState("");
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [copiedOrderDetails, setCopiedOrderDetails] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const fileRef = useRef(null);
  const currentImage = side === "Front" ? frontImage : backImage;

  const upload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setNotice("من فضلك اختار ملف صورة صالح."); return; }
    if (file.size > 12 * 1024 * 1024) { setNotice("حجم الصورة لازم يكون أقل من 12 ميجابايت."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      if (side === "Front") setFrontImage(reader.result);
      else setBackImage(reader.result);
      setNotice(`${side === "Front" ? "الغلاف الأمامي" : "الغلاف الخلفي"} اتحدّث بنجاح.`);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const clearSide = () => {
    if (side === "Front") setFrontImage(null); else setBackImage(null);
    setNotice(`تم حذف صورة ${side === "Front" ? "الغلاف الأمامي" : "الغلاف الخلفي"}.`);
  };

  const reset = () => {
    setFrontImage(null); setBackImage(null); setOpen(false); setSide("Front"); setSpiralPosition("Left"); setPaperCount("50");
    setNotice("تمت إعادة ضبط المعاينة.");
  };

  const orderMessage = [
    "أهلًا BeYourself، حابب أطلب نوت بوك بتصميم مخصص.",
    `المقاس: ${size}`,
    `نوع التجليد: ${binding === "Hardcover" ? "غلاف مقوّى" : "سلك حلزوني"}`,
    ...(binding === "Spiral-bound" ? [`مكان السلك: ${spiralPosition === "Left" ? "الجانب الأيسر" : "الحافة العلوية"}`] : []),
    `عدد الورق: ${paperCount} ورقة`,
    "نوع الورق: مسطّر",
    `الغلاف الأمامي: ${frontImage ? "هرفق صورته في الرسالة" : "بدون تصميم مخصص"}`,
    `الغلاف الخلفي: ${backImage ? "هرفق صورته في الرسالة" : "بدون تصميم مخصص"}`,
    "برجاء تأكيد السعر ومدة التجهيز قبل تأكيد الطلب.",
  ].join("\n");

  const copyOrderDetails = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopiedOrderDetails(true);
      setCopyMessage("تم نسخ التفاصيل. افتح إنستجرام والصق الرسالة في المحادثة.");
    } catch (error) {
      // Fallback for browsers where Clipboard API is not available.
      const textArea = document.createElement("textarea");
      textArea.value = orderMessage;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      const copied = document.execCommand("copy");
      textArea.remove();
      if (copied) {
        setCopiedOrderDetails(true);
        setCopyMessage("تم نسخ التفاصيل. افتح إنستجرام والصق الرسالة في المحادثة.");
      } else {
        setCopyMessage("مش قادرين ننسخ تلقائيًا. اضغط مطولًا على تفاصيل الطلب وانسخها يدويًا.");
      }
    }
  };

  const openOrderModal = () => {
    setCopiedOrderDetails(false);
    setCopyMessage("");
    setShowOrderModal(true);
  };


  return <main className="page-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="الصفحة الرئيسية لـ BeYourself"><img className="brand-image" src={`${import.meta.env.BASE_URL}beyourself-instagram-logo.webp`} alt="شعار BeYourself"/></a>
      <span className="top-note">صمّم النوت بوك بتاعك</span>
      <a className="insta-link" href="https://www.instagram.com/beeyourself317/" target="_blank" rel="noreferrer">إنستجرام <ArrowUpRight size={15}/></a>
    </header>

    <section className="intro">
      <p className="eyebrow"><span className="eyebrow-line"/> تصميم معمول مخصوص ليك</p>
      <h1>صمّم نوت بوكك<br/><em>على ذوقك!</em></h1>
      <p className="intro-copy">اختار مقاس النوت بوك ونوع التجليد، وارفع تصميم الغلاف الأمامي والخلفي، وشوف شكل النوت بوك في معاينة ثلاثية الأبعاد قبل ما تطلبه.</p>
    </section>

    <section className="studio">
      <div className="preview-panel">
        <div className="preview-top">
          <div><span className="step">01 · المعاينة</span><h2>شوف النوت بوك بتاعك</h2></div>
          <span className="live-dot"><i/> معاينة مباشرة</span>
        </div>
        <div className="canvas-wrap">
          <Scene size={size} binding={binding} spiralPosition={spiralPosition} frontImage={frontImage} backImage={backImage} open={open} onToggle={() => setOpen(!open)} paper={paper} paperCount={paperCount}/>
          <div className="canvas-hint"><RotateCw size={14}/> اسحب للتدوير · قرّب بإصبعين أو بعجلة الماوس</div>
          <button className="open-control" onClick={() => setOpen(!open)}>{open ? <><X size={15}/> اقفل النوت بوك</> : <><ImagePlus size={15}/> افتح النوت بوك</>}</button>
          <div className="view-label">{open ? "من الداخل" : "معاينة ثلاثية الأبعاد"}</div>
        </div>
        <div className="preview-bottom">
          <span><i className="tiny-dot"/> التغييرات بتظهر فورًا</span>
          <button className="reset-btn" onClick={reset}><RotateCcw size={14}/> إعادة ضبط المعاينة</button>
        </div>
      </div>

      <aside className="editor-panel">
        <div className="editor-heading"><span className="step">02 · خصّص تصميمك</span><span className="draft-tag">من إبداعك</span></div>
        <h2>يلا نصمّم نوت بوكك</h2>
        <p className="muted">اختار المقاس ونوع التجليد، وبعدها أضف تصميمك على الغلاف الأمامي والخلفي.</p>

        <div className="form-section">
          <div className="section-title"><span>مقاس النوت بوك</span><small>اختار مقاس واحد</small></div>
          <div className="choice-row">
            {["A5", "A6"].map(v => <button key={v} className={`choice ${size === v ? "selected" : ""}`} onClick={() => setSize(v)}><strong>{v}</strong><small>{v === "A5" ? "148 × 210 مم" : "105 × 148 مم"}</small>{size === v && <Check size={15}/>}</button>)}
          </div>
        </div>

        <div className="form-section">
          <div className="section-title"><span>نوع التجليد</span><small>اختار نوع واحد</small></div>
          <div className="choice-row">
            {["Hardcover", "Spiral-bound"].map(v => <button key={v} className={`choice ${binding === v ? "selected" : ""}`} onClick={() => setBinding(v)}><strong>{v === "Hardcover" ? "غلاف مقوّى" : "سلك حلزوني"}</strong><small>{v === "Hardcover" ? "متين وكلاسيكي" : "عملي وسهل التقليب"}</small>{binding === v && <Check size={15}/>}</button>)}
          </div>
        </div>

        {binding === "Spiral-bound" && <div className="form-section spiral-position-section">
          <div className="section-title"><span>مكان السلك</span><small>اختار مكان التجليد</small></div>
          <div className="choice-row">
            <button type="button" className={`choice spiral-choice ${spiralPosition === "Left" ? "selected" : ""}`} onClick={() => setSpiralPosition("Left")} aria-pressed={spiralPosition === "Left"}>
              <span className="spiral-diagram spiral-left" aria-hidden="true"><i/><i/><i/><i/></span>
              <strong>الجانب الأيسر</strong><small>سلك رأسي</small>{spiralPosition === "Left" && <Check size={15}/>}
            </button>
            <button type="button" className={`choice spiral-choice ${spiralPosition === "Top" ? "selected" : ""}`} onClick={() => setSpiralPosition("Top")} aria-pressed={spiralPosition === "Top"}>
              <span className="spiral-diagram spiral-top" aria-hidden="true"><i/><i/><i/><i/></span>
              <strong>الحافة العلوية</strong><small>سلك أفقي</small>{spiralPosition === "Top" && <Check size={15}/>}
            </button>
          </div>
          <p className="helper">شكل النوت بوك وتفاصيل الطلب هيتحدّثوا حسب اختيارك.</p>
        </div>}

        <div className="form-section">
          <div className="section-title"><span>تصميم الغلاف</span><small>JPG أو PNG · حتى 12 ميجابايت</small></div>
          <div className="side-tabs">
            {["Front", "Back"].map(v => <button key={v} onClick={() => setSide(v)} className={side === v ? "active" : ""}>{v === "Front" ? "الغلاف الأمامي" : "الغلاف الخلفي"} {((v === "Front" && frontImage) || (v === "Back" && backImage)) && <span className="uploaded-dot"/>}</button>)}
          </div>
          <div className="upload-box">
            {currentImage ? <div className="uploaded-preview"><img src={currentImage} alt={side === "Front" ? "معاينة صورة الغلاف الأمامي" : "معاينة صورة الغلاف الخلفي"}/><div><strong>{side === "Front" ? "الغلاف الأمامي جاهز" : "الغلاف الخلفي جاهز"}</strong><small>تمت إضافة التصميم إلى معاينة النوت بوك.</small></div><button className="icon-btn" onClick={clearSide} aria-label="حذف صورة الغلاف"><X size={16}/></button></div> :
              <><div className="upload-icon"><Upload size={19}/></div><strong>ارفع صورة {side === "Front" ? "الغلاف الأمامي" : "الغلاف الخلفي"}</strong><p>اختار صورة من جهازك</p><button className="upload-btn" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> اختار صورة</button></>}
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload}/>
          </div>
          {currentImage && <button className="replace-btn" onClick={() => fileRef.current?.click()}>استبدال صورة الغلاف</button>}
          {notice && <p className="notice">{notice}</p>}
          <p className="helper">نصيحة: استخدم صورة طولية بجودة عالية، وسيب مسافة بسيطة بين الكلام وحواف التصميم.</p>
        </div>

        <div className="form-section">
          <div className="section-title"><span>الصفحات الداخلية</span><small>متضمنة</small></div>
          <div className="paper-choice"><span className="paper-swatch"><span/></span><div><strong>ورق مسطّر</strong><small>صفحات مناسبة للكتابة اليومية</small></div><span className="included">متاح</span></div>
        </div>

        <div className="form-section">
          <div className="section-title"><span>عدد الورق</span><small>اختار عدد الورق الداخلي</small></div>
          <div className="choice-row paper-count-row">
            {["50", "75", "100"].map((count) => (
              <button
                key={count}
                type="button"
                className={`choice paper-count-choice ${paperCount === count ? "selected" : ""}`}
                onClick={() => setPaperCount(count)}
                aria-pressed={paperCount === count}
              >
                <strong>{count} ورقة</strong>
                <small>{count === "50" ? "خفيف" : count === "75" ? "متوسط" : "أكبر سعة"}</small>
                {paperCount === count && <Check size={15}/>}
              </button>
            ))}
          </div>
        </div>

        <div className="order-card">
          <div className="order-copy"><span className="step">03 · راجع واطلب</span><strong>جاهز تطلب النوت بوك؟</strong><p>راجع اختياراتك، انسخ تفاصيل الطلب، وبعدها افتح محادثتنا على إنستجرام وارفق صور الأغلفة.</p></div>
          <button type="button" className="order-btn" onClick={openOrderModal}>كمّل الطلب على إنستجرام <ArrowUpRight size={17}/></button>
          <small className="order-footnote">مش محتاج تنزّل ملف. هتنسخ التفاصيل من النافذة، وترفق صور الأغلفة من معرض الصور في إنستجرام.</small>
        </div>
      </aside>
    </section>

    {showOrderModal && (
      <div className="order-modal-overlay" onClick={() => setShowOrderModal(false)}>
        <section
          className="order-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-modal-title"
          onClick={(event) => event.stopPropagation()}
        >
          <button type="button" className="modal-close" onClick={() => setShowOrderModal(false)} aria-label="إغلاق النافذة">
            <X size={19}/>
          </button>
          <span className="modal-eyebrow">BeYourself · طلب مخصص</span>
          <h2 id="order-modal-title">تفاصيل طلبك جاهزة!</h2>
          <p className="modal-intro">انسخ الرسالة دي، وبعدها افتح محادثتنا على إنستجرام والصقها، وارفق صور الأغلفة.</p>

          <div className="order-details-grid">
            <div className="order-detail-item"><span>المقاس</span><strong>{size}</strong></div>
            <div className="order-detail-item"><span>نوع التجليد</span><strong>{binding === "Hardcover" ? "غلاف مقوّى" : "سلك حلزوني"}</strong></div>
            {binding === "Spiral-bound" && <div className="order-detail-item"><span>مكان السلك</span><strong>{spiralPosition === "Left" ? "الجانب الأيسر" : "الحافة العلوية"}</strong></div>}
            <div className="order-detail-item"><span>عدد الورق</span><strong>{paperCount} ورقة</strong></div>
            <div className="order-detail-item"><span>نوع الورق</span><strong>مسطّر</strong></div>
          </div>

          <div className="order-message-preview" dir="rtl">{orderMessage}</div>

          <div className="modal-upload-note">
            <strong>الصور اللي هترفقها في المحادثة</strong>
            <p>{frontImage ? "✓ صورة الغلاف الأمامي جاهزة — اختار نفس الصورة من معرض الصور." : "• مفيش صورة مرفوعة للغلاف الأمامي."}</p>
            <p>{backImage ? "✓ صورة الغلاف الخلفي جاهزة — اختار نفس الصورة من معرض الصور." : "• مفيش صورة مرفوعة للغلاف الخلفي."}</p>
            <small>مهم: إنستجرام مش بيسمح للموقع يرفق الصور تلقائيًا. لازم تختار الصور بنفسك من معرض الصور بعد فتح المحادثة.</small>
          </div>

          <div className="order-modal-actions">
            <button type="button" className="copy-order-btn" onClick={copyOrderDetails}>
              {copiedOrderDetails ? <Check size={17}/> : <Copy size={17}/>}
              {copiedOrderDetails ? "تم نسخ التفاصيل" : "انسخ تفاصيل الطلب"}
            </button>
            <a className="modal-instagram-btn" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" onClick={() => setShowOrderModal(false)}>
              افتح محادثة إنستجرام <ArrowUpRight size={17}/>
            </a>
          </div>
          {copyMessage && <p className="copy-feedback" role="status" aria-live="polite">{copyMessage}</p>}
        </section>
      </div>
    )}

    <footer className="footer"><span>© {new Date().getFullYear()} BeYourself</span><span>أفكارك، بطريقتك</span><a href="https://www.instagram.com/beeyourself317/" target="_blank" rel="noreferrer">@beeyourself317</a></footer>
  </main>;
}

export default App;
