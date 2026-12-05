// AI জয়েন্ট ফটো মেকার মোডাল অ্যাক্টিভেশন ও ক্লোজিং হ্যান্ডেলার
  function openAiJointPhotoMakerModal() {
      if (typeof setActiveMode === 'function') setActiveMode('mode-ai-joint-photo-maker');
      const modal = document.getElementById('aiJointPhotoMakerModal');
      if (modal) {
          modal.style.display = 'flex';
          document.body.style.overflow = 'hidden';
      }
  }

  function closeAiJointPhotoMakerModal() {
      const modal = document.getElementById('aiJointPhotoMakerModal');
      if (modal) {
          modal.style.display = 'none';
          document.body.style.overflow = '';

          const sec = document.getElementById('aijpVideoSection');
          const iframe = document.getElementById('aijpTutorialIframe');
          const btn = document.getElementById('aijpVideoTriggerBtn');

          if (sec && sec.style.display !== 'none') {
              sec.style.display = 'none';
              if (iframe) iframe.src = 'about:blank';
              isAijpVideoLoaded = false;
          }

          if (btn) {
              btn.innerHTML = '<i class="fa-brands fa-youtube"></i> <span>কিভাবে করবেন ভিডিও দেখুন!</span>';
              btn.style.background = 'linear-gradient(135deg, #e11d48, #be123c)';
          }
      }
  }

  // জয়েন্ট পাসপোর্ট ফটোর অফিশিয়াল প্রম্পট (যেকোনো দুইজনের ছবির জন্য সার্বজনীন 1.9x1.5 / 5:4 রেশিও)
  const aiJointPhotoPrompt = `Create an official, high-resolution, professional bank-standard joint passport photograph in a landscape orientation with a 1.9 x 1.5 inches (width by height) aspect ratio, combining the two individuals from the uploaded mobile photos side-by-side in a tight, close-up chest-up composition. Position the first person on the left and the second person on the right, placed closely together with slight natural shoulder overlap so the frame is evenly filled from edge to edge without full-body or waist-down visibility. Strictly straighten, level, and align both individuals' heads, necks, and shoulders so they are completely upright, perfectly vertical, front-facing, and looking directly at the camera at a natural horizontal eye level with balanced posture. Keep the exact facial features, face shapes, skin tones, neutral expressions, and identities of both people 100% identical to the original photos with zero alterations. Retain each person's exact original clothing and headwear from their uploaded photos while straightening the collars and shoulders and restoring the fabric to look crisp, wrinkle-free, stain-free, and vibrant. Apply soft, even studio lighting to eliminate harsh shadows and preserve natural skin texture, set against a solid, pure white (#FFFFFF) seamless background, captured with sharp DSLR studio focus. In other words, the image size will have this 5:4 ratio.`;

  // ইউটিউব ভিডিও টিউটোরিয়াল লিংক (নিচের YOUR_VIDEO_ID এর জায়গায় আপনার ইউটিউব ভিডিও আইডি বসিয়ে দেবেন)
  const aijpTutorialVideoUrl = "https://www.youtube.com/embed/pIK7BXtkqkk?controls=0&modestbranding=1&rel=0&disablekb=1&fs=0&iv_load_policy=3&autoplay=1";
  let isAijpVideoLoaded = false;

  // ভিডিও টিউটোরিয়াল ওপেন ও ক্লোজ ফাংশন (কন্ট্রোলস ছাড়া সচল)
  function toggleAijpTutorialVideo() {
      const sec = document.getElementById('aijpVideoSection');
      const iframe = document.getElementById('aijpTutorialIframe');
      const btn = document.getElementById('aijpVideoTriggerBtn');

      if (!sec) return;

      if (sec.style.display === 'none' || !sec.style.display) {
          if (!isAijpVideoLoaded && iframe) {
              iframe.src = aijpTutorialVideoUrl;
              isAijpVideoLoaded = true;
          }
          sec.style.display = 'block';
          btn.innerHTML = '<i class="fa-solid fa-xmark"></i> <span>ভিডিও টিউটোরিয়াল বন্ধ করুন!</span>';
          btn.style.background = 'linear-gradient(135deg, #475569, #334155)';
      } else {
          sec.style.display = 'none';
          if (iframe) iframe.src = 'about:blank';
          isAijpVideoLoaded = false;
          btn.innerHTML = '<i class="fa-brands fa-youtube"></i> <span>কিভাবে করবেন ভিডিও দেখুন!</span>';
          btn.style.background = 'linear-gradient(135deg, #e11d48, #be123c)';
      }
  }

  // ১-ক্লিকে জয়েন্ট প্রম্পট কপি ও গুগল এআই ওপেন লজিক
  function openGoogleAiJointAndCopyPrompt() {
      if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(aiJointPhotoPrompt).then(() => {
              showAijpToast();
          }).catch(() => {
              fallbackCopyJointPromptText(aiJointPhotoPrompt);
          });
      } else {
          fallbackCopyJointPromptText(aiJointPhotoPrompt);
      }

      setTimeout(function () {
          window.open('https://www.google.com/webhp', '_blank');
      }, 400);
  }

  // ফ্যালব্যাক কপি মেথড
  function fallbackCopyJointPromptText(text) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
          document.execCommand('copy');
          showAijpToast();
      } catch (err) {
          console.error("Failed to copy joint prompt", err);
      }
      document.body.removeChild(textArea);
  }

  // সাকসেস টোস্ট দেখানোর লজিক
  function showAijpToast() {
      const toast = document.getElementById('aijpToast');
      if (toast) {
          toast.style.display = 'block';
          setTimeout(function () {
              toast.style.display = 'none';
          }, 3000);
      }
  }
