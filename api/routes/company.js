const createRouter = require('../utils/createRouter');
const { z } = require('zod');
const path = require('path');
const fs = require('fs/promises');
const CompanyModel = require('../models/company');
const { detectImage, safeFileName, imageUploadMiddleware } = require('../utils/imageUpload');
const { authenticateToken } = require('../middleware/auth');
const { requireCapability } = require('../middleware/rbac');
const { invalidateCompanies } = require('../services/scheduleCache');
const cache = require('../services/cache');
const { HttpError } = require('../utils/httpError');
const validate = require('../middleware/validate');
const {
  attachUserId,
  checkOwnership,
  getUserScopedRecord,
  createUserScopedRecord,
  updateUserScopedRecord,
  deleteUserScopedRecord
} = require('../middleware/userScoping');

const router = createRouter();

const uploadMiddleware = imageUploadMiddleware();

// logos live here, and its the only dir we write to or delete from
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// write the image out under our own name, with the extension the bytes say it is
async function storeLogo(file) {
  const detected = detectImage(file.buffer);
  if (!detected) {
    throw new HttpError(400, 'That file is not a valid image');
  }

  const fileName = safeFileName(detected.ext);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, fileName), file.buffer);

  // relative, so the stored value still works if the app moves host
  return `uploads/${fileName}`;
}

// stay inside the uploads dir, or a bad db value points this at ../.env
async function removeLogo(storedPath) {
  if (!storedPath) return;

  const fileName = path.basename(storedPath);
  const target = path.resolve(UPLOAD_DIR, fileName);

  if (!target.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) return;

  await fs.unlink(target).catch(() => {});
}

// Apply authentication to all routes
router.use(authenticateToken);

// anyone can view companies; only managers change them
router.use((req, res, next) => {
  if (req.method === 'GET') return next();
  return requireCapability('companies.manage')(req, res, next);
});

const companyFields = {
  companyName: z.string().trim().min(2, 'must be at least 2 characters'),
  companyCity: z.string().trim().min(2, 'must be at least 2 characters'),
  companyCountry: z.string().trim().min(2, 'must be at least 2 characters'),
  companyCategory: z.string().trim().min(2, 'must be at least 2 characters'),
  companyDate: z.string().min(1, 'is required')
};

const createCompanySchema = z.object(companyFields);
const updateCompanySchema = z.object(companyFields).partial();

const jobSiteSchema = z.object({
  address: z.string().trim().max(300).optional().default(''),
  lat: z.coerce.number().min(-90, 'must be between -90 and 90').max(90, 'must be between -90 and 90'),
  lng: z.coerce.number().min(-180, 'must be between -180 and 180').max(180, 'must be between -180 and 180'),
  // under 25m and normal GPS drift locks people out, over 2km and the fence
  // stops meaning anything
  radiusMeters: z.coerce.number().min(25, 'must be between 25 and 2000 metres').max(2000, 'must be between 25 and 2000 metres')
});

router.post('/', attachUserId, uploadMiddleware.single('file'), validate(createCompanySchema), async (req, res) => {
  const companyData = { ...req.body };

  if (req.file) {
    companyData.companyPhoto = await storeLogo(req.file);
  }

  const companyDoc = await createUserScopedRecord(CompanyModel, req.user.id, companyData);
  await invalidateCompanies(req.user.id);

  res.status(201).json({
    message: 'Company created successfully',
    company: companyDoc
  });
});

router.get('/', async (req, res) => {
  const companies = await cache.getOrSet(
    cache.key('companies', req.user.id, 'list'),
    { ttl: cache.TTL.companies, tags: cache.tagsFor('companies', req.user.id) },
    () => CompanyModel.find({ userId: req.user.id }).lean()
  );
  res.json(companies);
});

router.get('/:id', async (req, res) => {
  const companyId = req.params.id;

  if (!companyId.match(/^[0-9a-fA-F]{24}$/)) {
    throw new HttpError(400, 'Invalid company ID format');
  }

  const company = await getUserScopedRecord(CompanyModel, req.user.id, companyId);
  if (!company) {
    throw new HttpError(404, 'Company not found');
  }
  res.json(company);
});

router.delete('/:id', checkOwnership('company', 'id'), async (req, res) => {
  await removeLogo(req.resource.companyPhoto);
  await deleteUserScopedRecord(CompanyModel, req.user.id, req.params.id);
  await invalidateCompanies(req.user.id);
  res.json({ message: 'Company deleted successfully' });
});

// Pin the job site. kept off the main company form because that one is
// multipart (it carries the logo), and this is a plain JSON save.
router.put('/:id/job-site', checkOwnership('company', 'id'), validate(jobSiteSchema), async (req, res) => {
  const company = await updateUserScopedRecord(CompanyModel, req.user.id, req.params.id, {
    jobSite: req.body
  });
  if (!company) {
    throw new HttpError(404, 'Company not found');
  }

  await invalidateCompanies(req.user.id);
  res.json({ message: 'Job site saved', company });
});

router.put('/:id', checkOwnership('company', 'id'), uploadMiddleware.single('file'), validate(updateCompanySchema), async (req, res) => {
  const updateFields = { ...req.body };

  if (req.file) {
    updateFields.companyPhoto = await storeLogo(req.file);
    await removeLogo(req.resource.companyPhoto);
  }

  const updatedCompany = await updateUserScopedRecord(CompanyModel, req.user.id, req.params.id, updateFields);
  if (!updatedCompany) {
    throw new HttpError(404, 'Company not found');
  }

  await invalidateCompanies(req.user.id);
  res.json({ message: 'Company updated successfully', company: updatedCompany });
});

module.exports = router;
