#!/usr/bin/env python3
"""Synthetic boundary tests for verify_responses.py (no server needed).

Run: python3 scripts/seo/test_verify_responses.py
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_responses import (  # noqa: E402
    PageParser,
    breadcrumb_issues,
    description_issues,
    redirect_issues,
)


class DescriptionIssuesTest(unittest.TestCase):
    def test_chinese_boundaries(self):
        for length, ok in [(64, False), (65, True), (80, True), (81, False)]:
            issues = description_issues('zh-HK', ['字' * length], noindex=False)
            self.assertEqual(issues == [], ok, f'zh length {length}')

    def test_english_boundaries(self):
        for length, ok in [(139, False), (140, True), (160, True), (161, False)]:
            issues = description_issues('en', ['a' * length], noindex=False)
            self.assertEqual(issues == [], ok, f'en length {length}')

    def test_missing_lang_is_an_error(self):
        self.assertEqual(
            description_issues(None, ['字' * 70], noindex=False),
            ['Missing html lang'],
        )
        self.assertEqual(
            description_issues('', ['字' * 70], noindex=False),
            ['Missing html lang'],
        )

    def test_unsupported_lang_is_an_error(self):
        self.assertTrue(description_issues('fr', ['a' * 150], noindex=False))

    def test_noindex_only_needs_one_non_empty(self):
        self.assertEqual(description_issues('zh-HK', ['短'], noindex=True), [])
        self.assertEqual(description_issues(None, ['x' * 300], noindex=True), [])
        self.assertTrue(description_issues('zh-HK', [], noindex=True))
        self.assertTrue(description_issues('zh-HK', [''], noindex=True))
        self.assertTrue(description_issues('zh-HK', ['  '], noindex=True))
        self.assertTrue(description_issues('zh-HK', ['一', '二'], noindex=True))

    def test_indexable_needs_exactly_one(self):
        self.assertTrue(description_issues('zh-HK', [], noindex=False))
        self.assertTrue(
            description_issues('zh-HK', ['字' * 70, '字' * 70], noindex=False)
        )


class RedirectIssuesTest(unittest.TestCase):
    item = {'path': '/ai/study-plan', 'status': 308, 'redirect_to': '/subjects'}

    def test_exact_redirect_passes(self):
        self.assertEqual(redirect_issues(self.item, 308, {'location': '/subjects'}), [])
        self.assertEqual(
            redirect_issues(
                self.item, 308, {'location': 'https://www.dselevelup.com/subjects'}
            ),
            [],
        )

    def test_wrong_status_or_location_fails(self):
        self.assertTrue(redirect_issues(self.item, 200, {'location': '/subjects'}))
        self.assertTrue(redirect_issues(self.item, 307, {'location': '/subjects'}))
        self.assertTrue(redirect_issues(self.item, 308, {'location': '/practice'}))
        self.assertTrue(redirect_issues(self.item, 308, {}))


class BreadcrumbIssuesTest(unittest.TestCase):
    def test_public_page_needs_breadcrumb_list(self):
        self.assertTrue(breadcrumb_issues({}, ['WebSite']))
        self.assertEqual(breadcrumb_issues({}, ['BreadcrumbList']), [])

    def test_noindex_page_is_exempt(self):
        self.assertEqual(breadcrumb_issues({'noindex': True}, []), [])

    def test_per_route_exemption_needs_reason(self):
        self.assertEqual(
            breadcrumb_issues(
                {'breadcrumb': False, 'breadcrumb_reason': 'immersive tool page'}, []
            ),
            [],
        )
        self.assertTrue(breadcrumb_issues({'breadcrumb': False}, []))
        self.assertTrue(
            breadcrumb_issues({'breadcrumb': False, 'breadcrumb_reason': '  '}, [])
        )


class PageParserLangTest(unittest.TestCase):
    def test_reads_html_lang(self):
        parser = PageParser()
        parser.feed('<html lang="zh-HK"><head><title>t</title></head></html>')
        self.assertEqual(parser.lang, 'zh-HK')

    def test_missing_html_lang(self):
        parser = PageParser()
        parser.feed('<html><head><title>t</title></head></html>')
        self.assertIsNone(parser.lang)


if __name__ == '__main__':
    unittest.main(verbosity=2)
