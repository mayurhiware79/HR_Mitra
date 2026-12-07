# Contributing to HR Mitra

Thank you for your interest in contributing to HR Mitra! We welcome contributions from the community.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear title and description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Environment details (OS, Python version, Node version)

### Suggesting Enhancements

Feature requests are welcome! Please include:
- Clear use case description
- Expected behavior
- Why this would be useful
- Any implementation ideas

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Write clear, commented code
   - Follow existing code style
   - Add tests for new features
   - Update documentation

4. **Test your changes**
   ```bash
   # Run backend tests
   cd backend
   python -m pytest

   # Run frontend build
   cd frontend
   npm run build
   ```

5. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```

   Use conventional commits:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation changes
   - `style:` Code style changes
   - `refactor:` Code refactoring
   - `test:` Test updates
   - `chore:` Build/tooling changes

6. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```

7. **Open a Pull Request**
   - Provide clear description
   - Link related issues
   - Include screenshots for UI changes

## 📋 Development Guidelines

### Code Style

**Python:**
- Follow PEP 8
- Use type hints
- Write docstrings for functions
- Keep functions focused and small

**JavaScript/React:**
- Use functional components with hooks
- Follow ESLint configuration
- Use meaningful variable names
- Comment complex logic

### Testing

- Write tests for new features
- Maintain or improve test coverage
- Run all tests before submitting PR
- Include both unit and integration tests

### Documentation

- Update README.md if adding features
- Update API_DOCUMENTATION.md for new endpoints
- Add inline code comments
- Update CHANGELOG.md

## 🏗️ Project Structure

```
backend/        # FastAPI backend
  app/          # Application code
  tests/        # Backend tests
frontend/       # React frontend
  src/          # Source code
    components/ # React components
    pages/      # Route pages
    api/        # API client
assistant/      # Core answer engine
data/           # Data generation
```

## 🧪 Running Tests

```bash
# Backend tests
cd backend
python -m pytest -v

# With coverage
python -m pytest --cov=app --cov-report=html

# Core algorithm tests
python -m pytest

# Frontend build (validation)
cd frontend
npm run build
```

## 📝 Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Example:**
```
feat(documents): add bulk upload functionality

- Add endpoint for multiple file upload
- Update UI with batch progress indicator
- Add tests for bulk operations

Closes #123
```

## 🔍 Code Review Process

1. All PRs require review before merging
2. Address review comments
3. Keep PRs focused and small
4. Squash commits before merging
5. Ensure CI passes

## 🚀 Release Process

1. Update version in package.json and backend/app/main.py
2. Update CHANGELOG.md
3. Create release tag
4. Deploy to staging
5. Test thoroughly
6. Deploy to production

## 💬 Communication

- **Issues**: For bugs and feature requests
- **Discussions**: For questions and ideas
- **Pull Requests**: For code contributions

## 📜 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn and grow

## ⚖️ License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Project documentation

---

**Thank you for contributing to HR Mitra!** 🎉
