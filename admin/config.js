window.CMS.init({
  config: {
    backend: {
      name: 'github',
      repo: 'YOUR_GITHUB_USERNAME/YOUR_REPOSITORY',
      branch: 'main'
    },
    media_folder: 'assets/uploads',
    public_folder: '/assets/uploads',
    collections: [
      {
        name: 'portfolio',
        label: 'Portfolio Content',
        files: [
          {
            name: 'homepage',
            label: 'Portfolio Information',
            file: 'index.html',
            fields: [
              { label: 'Full Name', name: 'name', widget: 'string', required: false },
              { label: 'Professional Title', name: 'title', widget: 'string', required: false },
              { label: 'Profile Image', name: 'profile', widget: 'image', required: false },
              { label: 'Photos and Media', name: 'media', widget: 'list', required: false, field: { label: 'File', name: 'file', widget: 'file' } }
            ]
          }
        ]
      }
    ]
  }
});
