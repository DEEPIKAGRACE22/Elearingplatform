import { Pipe, PipeTransform } from '@angular/core';
import { Course } from '../../models/course';

@Pipe({
  name: 'courseFilter',
  standalone: true
})
export class CourseFilterPipe implements PipeTransform {
  transform(
    courses: Course[] | null,
    searchTerm = '',
    category = 'All',
    difficulty = 'All',
    duration = 'All',
    priceBand = 'All'
  ): Course[] {
    if (!courses) {
      return [];
    }

    const search = searchTerm.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesSearch =
        !search ||
        course.title.toLowerCase().includes(search) ||
        course.description.toLowerCase().includes(search);

      const matchesCategory = category === 'All' || course.category === category;
      const matchesDifficulty = difficulty === 'All' || course.level === difficulty;
      const matchesDuration = duration === 'All' || course.duration === duration;
      const matchesPrice =
        priceBand === 'All' ||
        (priceBand === 'Budget (<$60)' && course.price < 60) ||
        (priceBand === 'Standard ($60-$90)' && course.price >= 60 && course.price <= 90) ||
        (priceBand === 'Premium (>$90)' && course.price > 90);

      return matchesSearch && matchesCategory && matchesDifficulty && matchesDuration && matchesPrice;
    });
  }
}
